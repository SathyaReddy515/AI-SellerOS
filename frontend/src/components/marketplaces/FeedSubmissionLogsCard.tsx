import React, { useState } from 'react';
import {
  FileText,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ExternalLink,
  Filter,
  Send,
  Zap,
  ChevronDown,
  Trash2
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';

export interface FeedSubmissionLog {
  id: string;
  channel: 'Amazon' | 'Shopify' | 'Walmart' | 'eBay';
  feedType: string;
  skuCount: number;
  submittedAt: string;
  status: 'SUCCESS' | 'IN_PROGRESS' | 'WARNING' | 'FAILED';
  errorsCount: number;
  warningsCount: number;
  feedFileName: string;
  rawPayloadSnippet: string;
}

interface FeedSubmissionLogsCardProps {
  logs?: FeedSubmissionLog[];
  onDeleteLog?: (id: string) => void;
  onPushChannels?: () => void;
}

export const FeedSubmissionLogsCard: React.FC<FeedSubmissionLogsCardProps> = ({
  logs: externalLogs,
  onDeleteLog,
  onPushChannels,
}) => {
  const [filterChannel, setFilterChannel] = useState<string>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);

  const [internalLogs, setInternalLogs] = useState<FeedSubmissionLog[]>([
    {
      id: 'FEED-AMZ-2026-9812',
      channel: 'Amazon',
      feedType: 'POST_PRODUCT_DATA (Flat File v4.1)',
      skuCount: 240,
      submittedAt: 'Today at 13:10',
      status: 'SUCCESS',
      errorsCount: 0,
      warningsCount: 0,
      feedFileName: 'amazon_sp_api_feed_9812.tsv',
      rawPayloadSnippet: 'feed_product_type\titem_sku\tstandard_price\tbrand_name\nshirt\tNOR-2001-BLK\t34.99\tNordicWear'
    },
    {
      id: 'FEED-SHOP-2026-8711',
      channel: 'Shopify',
      feedType: 'GraphQL productCreateBatch',
      skuCount: 180,
      submittedAt: 'Today at 12:45',
      status: 'SUCCESS',
      errorsCount: 0,
      warningsCount: 0,
      feedFileName: 'shopify_graphql_batch_8711.json',
      rawPayloadSnippet: '{"input": {"title": "NordicWear Crewneck", "variants": [{"sku": "NOR-2001", "price": "31.49"}]}}'
    },
    {
      id: 'FEED-WMT-2026-7643',
      channel: 'Walmart',
      feedType: 'Item Spec 4.2 MP Feed',
      skuCount: 110,
      submittedAt: 'Today at 11:30',
      status: 'WARNING',
      errorsCount: 0,
      warningsCount: 2,
      feedFileName: 'walmart_spec_4_2_feed_7643.json',
      rawPayloadSnippet: '{"ItemFeedHeader": {"version": "4.2"}, "Item": [{"sku": "NOR-2001", "productName": "NordicWear"}]}'
    },
    {
      id: 'FEED-EBAY-2026-6520',
      channel: 'eBay',
      feedType: 'Inventory REST bulkCreateOrReplace',
      skuCount: 75,
      submittedAt: 'Yesterday at 18:20',
      status: 'IN_PROGRESS',
      errorsCount: 0,
      warningsCount: 0,
      feedFileName: 'ebay_inventory_payload_6520.json',
      rawPayloadSnippet: '{"requests": [{"sku": "NOR-2001", "marketplaceId": "EBAY_US", "price": {"value": "39.19"}}]}'
    }
  ]);

  const activeLogs = externalLogs || internalLogs;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const handleDownloadFeed = (log: FeedSubmissionLog) => {
    const blob = new Blob([log.rawPayloadSnippet], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = log.feedFileName;
    link.click();

    setDownloadSuccessToast(`✓ Downloaded feed payload "${log.feedFileName}"`);
    setTimeout(() => setDownloadSuccessToast(null), 3000);
  };

  const handleDeleteLog = (logId: string) => {
    if (onDeleteLog) {
      onDeleteLog(logId);
    } else {
      setInternalLogs((prev) => prev.filter((l) => l.id !== logId));
    }
    setDownloadSuccessToast(`✓ Removed feed submission log "${logId}"`);
    setTimeout(() => setDownloadSuccessToast(null), 3000);
  };

  const filteredLogs = filterChannel === 'ALL'
    ? activeLogs
    : activeLogs.filter((l) => l.channel === filterChannel);

  return (
    <Card className="border-border shadow-md">
      <CardHeader className="border-b border-border bg-surface-elevated/40 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <CardTitle className="text-base">Feed Submission & Audit Trail Logs</CardTitle>
                <Badge variant="success" className="text-[10px]">Real-Time SP-API / GraphQL Telemetry</Badge>
              </div>
              <CardDescription className="text-xs">
                Inspect batch delivery statuses, diagnose taxonomy warnings, and download exact payloads submitted to marketplaces.
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {onPushChannels && (
              <Button
                variant="glow"
                size="sm"
                onClick={onPushChannels}
                className="text-xs gap-1.5 shadow-glow-ai bg-accent hover:bg-accent/90 text-white"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Push Channels</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="text-xs gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh Status</span>
            </Button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2 pt-3">
          <span className="text-xs text-text-muted flex items-center gap-1 font-semibold">
            <Filter className="w-3 h-3" />
            Filter Channel:
          </span>
          {['ALL', 'Amazon', 'Shopify', 'Walmart', 'eBay'].map((ch) => (
            <button
              key={ch}
              onClick={() => setFilterChannel(ch)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border ${
                filterChannel === ch
                  ? 'border-accent bg-accent text-white shadow-xs'
                  : 'border-border bg-surface text-text-secondary hover:border-accent/40'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {downloadSuccessToast && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs flex items-center justify-between animate-in fade-in">
            <div className="flex items-center space-x-2 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>{downloadSuccessToast}</span>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-surface-elevated border-b border-border text-text-muted">
              <tr>
                <th className="p-4 font-semibold">Feed ID & Channel</th>
                <th className="p-4 font-semibold">Schema Specification</th>
                <th className="p-4 font-semibold">SKUs Processed</th>
                <th className="p-4 font-semibold">Timestamp</th>
                <th className="p-4 font-semibold">Status & Diagnostics</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-elevated/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-text-primary">{log.id}</span>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {log.channel}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-text-muted font-mono block mt-0.5">
                      {log.feedFileName}
                    </span>
                  </td>

                  <td className="p-4 text-text-secondary">
                    {log.feedType}
                  </td>

                  <td className="p-4 font-mono font-bold text-accent">
                    {log.skuCount} SKUs
                  </td>

                  <td className="p-4 text-text-muted">
                    {log.submittedAt}
                  </td>

                  <td className="p-4">
                    {log.status === 'SUCCESS' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        SUBMITTED_SUCCESS
                      </span>
                    )}
                    {log.status === 'IN_PROGRESS' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        PROCESSING_FEED
                      </span>
                    )}
                    {log.status === 'WARNING' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                        <AlertTriangle className="w-3 h-3" />
                        2 Prop65 Warnings
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => handleDownloadFeed(log)}
                        className="gap-1 text-[11px]"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </Button>

                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="p-1.5 rounded-lg text-text-muted hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        title="Delete log entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

