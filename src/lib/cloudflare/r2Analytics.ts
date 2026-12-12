// src/lib/cloudflare/r2Analytics.ts

const CLASS_A_ACTIONS = new Set([
  'ListBuckets',
  'PutBucket',
  'ListObjects',
  'PutObject',
  'CopyObject',
  'CompleteMultipartUpload',
  'CreateMultipartUpload',
  'ListMultipartUploads',
  'UploadPart',
  'UploadPartCopy',
  'ListParts',
  'PutBucketEncryption',
  'PutBucketCors',
  'PutBucketLifecycleConfiguration',
]);

const CLASS_B_ACTIONS = new Set([
  'HeadBucket',
  'HeadObject',
  'GetObject',
  'UsageSummary',
  'GetBucketEncryption',
  'GetBucketLocation',
  'GetBucketCors',
  'GetBucketLifecycleConfiguration',
]);

export interface R2AccountMetrics {
  configured: boolean;
  bucketName: string;
  storageUsedBytes: number;
  storageLimitBytes: number; // 10 GB Free Tier
  objectCount: number;
  classAOps: number;
  classALimit: number; // 1,000,000 Free / month
  classBOps: number;
  classBLimit: number; // 10,000,000 Free / month
  bytesUploaded: number;
  bytesDownloaded: number;
  estimatedMonthlyCostUSD: number;
  error?: string;
}

const FREE_STORAGE_BYTES = 10 * 1024 * 1024 * 1024; // 10 GB
const FREE_CLASS_A = 1_000_000;
const FREE_CLASS_B = 10_000_000;

function resolveAccountId(): string {
  if (process.env.CLOUDFLARE_ACCOUNT_ID) {
    return process.env.CLOUDFLARE_ACCOUNT_ID.trim();
  }
  const endpoint = process.env.R2_ENDPOINT || '';
  const match = endpoint.match(/https?:\/\/([a-f0-9]{32})/i);
  return match?.[1] || '';
}

export async function fetchCloudflareR2Metrics(): Promise<R2AccountMetrics> {
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const accountId = resolveAccountId();
  const bucketName = process.env.R2_BUCKET?.trim() || '';

  const baseResult: R2AccountMetrics = {
    configured: false,
    bucketName,
    storageUsedBytes: 0,
    storageLimitBytes: FREE_STORAGE_BYTES,
    objectCount: 0,
    classAOps: 0,
    classALimit: FREE_CLASS_A,
    classBOps: 0,
    classBLimit: FREE_CLASS_B,
    bytesUploaded: 0,
    bytesDownloaded: 0,
    estimatedMonthlyCostUSD: 0,
  };

  if (!apiToken || !accountId) {
    return {
      ...baseResult,
      error: !apiToken
        ? 'CLOUDFLARE_API_TOKEN is missing in .env'
        : 'CLOUDFLARE_ACCOUNT_ID could not be resolved from R2_ENDPOINT',
    };
  }

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
  const storageStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const query = `
    query R2AccountUsage($accountTag: string!, $monthStart: Time!, $now: Time!, $storageStart: Time!, $bucketName: string) {
      viewer {
        accounts(filter: { accountTag: $accountTag }) {
          storage: r2StorageAdaptiveGroups(
            limit: 1
            filter: { datetime_geq: $storageStart, datetime_leq: $now, bucketName: $bucketName }
          ) {
            max {
              payloadSize
              metadataSize
              objectCount
            }
          }
          ops: r2OperationsAdaptiveGroups(
            limit: 10000
            filter: { datetime_geq: $monthStart, datetime_leq: $now }
          ) {
            sum {
              requests
            }
            dimensions {
              actionType
            }
          }
          bandwidth: r2BandwidthUsageAdaptiveGroups(
            limit: 1000
            filter: { datetime_geq: $monthStart, datetime_leq: $now, bucketName: $bucketName }
          ) {
            sum {
              bytesUpload
              bytesDownload
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables: {
          accountTag: accountId,
          monthStart: monthStart.toISOString(),
          now: now.toISOString(),
          storageStart: storageStart.toISOString(),
          bucketName: bucketName || undefined,
        },
      }),
      cache: 'no-store',
    });

    const json = await res.json();
    if (!res.ok || (Array.isArray(json.errors) && json.errors.length > 0)) {
      return {
        ...baseResult,
        configured: true,
        error: json.errors?.[0]?.message || `Cloudflare API error (${res.status})`,
      };
    }

    const accountData = json?.data?.viewer?.accounts?.[0];
    if (!accountData) {
      return { ...baseResult, configured: true };
    }

    const latestStorage = accountData.storage?.[0]?.max;
    const storageUsedBytes =
      (Number(latestStorage?.payloadSize) || 0) + (Number(latestStorage?.metadataSize) || 0);
    const objectCount = Number(latestStorage?.objectCount) || 0;

    let classAOps = 0;
    let classBOps = 0;
    for (const row of accountData.ops || []) {
      const action = row?.dimensions?.actionType || '';
      const count = Number(row?.sum?.requests) || 0;
      if (CLASS_A_ACTIONS.has(action)) classAOps += count;
      else if (CLASS_B_ACTIONS.has(action)) classBOps += count;
    }

    let bytesUploaded = 0;
    let bytesDownloaded = 0;
    for (const row of accountData.bandwidth || []) {
      bytesUploaded += Number(row?.sum?.bytesUpload) || 0;
      bytesDownloaded += Number(row?.sum?.bytesDownload) || 0;
    }

    const billableGB = Math.max(0, (storageUsedBytes - FREE_STORAGE_BYTES) / (1024 * 1024 * 1024));
    const billableClassAM = Math.max(0, (classAOps - FREE_CLASS_A) / 1_000_000);
    const billableClassBM = Math.max(0, (classBOps - FREE_CLASS_B) / 1_000_000);

    const estimatedMonthlyCostUSD = Number(
      (billableGB * 0.015 + billableClassAM * 4.5 + billableClassBM * 0.36).toFixed(2)
    );

    return {
      configured: true,
      bucketName,
      storageUsedBytes,
      storageLimitBytes: FREE_STORAGE_BYTES,
      objectCount,
      classAOps,
      classALimit: FREE_CLASS_A,
      classBOps,
      classBLimit: FREE_CLASS_B,
      bytesUploaded,
      bytesDownloaded,
      estimatedMonthlyCostUSD,
    };
  } catch (err: any) {
    return {
      ...baseResult,
      configured: true,
      error: err?.message || 'Failed to connect to Cloudflare GraphQL API',
    };
  }
}