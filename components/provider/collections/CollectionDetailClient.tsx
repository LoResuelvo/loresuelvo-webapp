"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CollectionPurpose, CollectionTransactions } from "@/domain/provider/collection-transactions";
import type { CollectionTransactionQuery } from "@/domain/provider/collection-transaction-query";
import type { CollectionTransactionsActionResult } from "@/app/prestador/mi-desempeno/cobros/transaction-actions";
import { getProviderCollectionTransactionsAction } from "@/app/prestador/mi-desempeno/cobros/transaction-actions";
import { t } from "@/infrastructure/i18n/translations";
import { CollectionTransactions as DetailView } from "./CollectionTransactions";

const actionButton = "rounded-lg px-4 py-2.5 text-base font-semibold shadow-sm disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-brand-secondary";

function CollectionDetailAlert({ error, pending, onRetry, onReset }: { error: string; pending: boolean; onRetry: () => void; onReset?: () => void }) {
  return (
    <div role="alert" className="space-y-3 rounded-xl border border-destructive/25 bg-badge-danger-bg p-4 text-badge-danger-fg">
      <p>{error}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={pending} onClick={onRetry} className={`${actionButton} bg-destructive text-white hover:bg-destructive`}>
          {t.providerCollections.retry}
        </button>
        {onReset && (
          <button type="button" disabled={pending} onClick={onReset} className={`${actionButton} border border-border bg-white text-foreground hover:bg-muted/60`}>
            {t.providerCollections.firstPage}
          </button>
        )}
      </div>
    </div>
  );
}

function withMoreTransactions(current: CollectionTransactionsActionResult | undefined, next: CollectionTransactions): CollectionTransactionsActionResult {
  if (!current?.success) return { success: true, data: next };
  return { success: true, data: { ...next, transactions: [...current.data.transactions, ...next.transactions] } };
}

export function CollectionDetailClient({ period, initialResult }: { period: CollectionTransactions["period"]; initialResult?: CollectionTransactionsActionResult }) {
  const [result, setResult] = useState(initialResult);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [purpose, setPurpose] = useState<CollectionPurpose | undefined>();
  const [pending, setPending] = useState(!initialResult);
  const sequence = useRef(0);
  const { from, to } = period;
  const lastQuery = useRef<CollectionTransactionQuery>({ from, to, ...(purpose ? { purpose } : {}) });

  const execute = useCallback(async (query: CollectionTransactionQuery) => {
    lastQuery.current = query;
    const request = ++sequence.current;
    const loadingMore = Boolean(query.cursor);
    setPending(true);
    try {
      const next = await getProviderCollectionTransactionsAction(query);
      if (request !== sequence.current) return;
      if (loadingMore && !next.success) {
        setMoreError(next.error);
        return;
      }
      setResult(current => (loadingMore && next.success ? withMoreTransactions(current, next.data) : next));
      setMoreError(null);
      setPurpose(query.purpose);
    } catch {
      if (request !== sequence.current) return;
      if (loadingMore) setMoreError(t.providerCollections.detailError);
      else setResult({ success: false, error: t.providerCollections.detailError });
    } finally {
      if (request === sequence.current) setPending(false);
    }
  }, []);

  const applyPurpose = useCallback((nextPurpose?: CollectionPurpose) => execute({ from, to, ...(nextPurpose ? { purpose: nextPurpose } : {}) }), [execute, from, to]);
  const loadMore = useCallback(() => (result?.success && result.data.nextCursor ? execute({ from, to, ...(purpose ? { purpose } : {}), cursor: result.data.nextCursor }) : undefined), [execute, from, to, purpose, result]);
  const retry = useCallback(() => execute(lastQuery.current), [execute]);
  const restart = useCallback(() => {
    const firstPageQuery = { ...lastQuery.current };
    delete firstPageQuery.cursor;
    return execute(firstPageQuery);
  }, [execute]);

  useEffect(() => {
    if (!initialResult) void applyPurpose();
    return () => { sequence.current += 1; };
  }, [initialResult, applyPurpose]);

  return <div className="space-y-3" aria-busy={pending}>
    <p role="status" className="text-sm">{pending ? t.providerCollections.detailLoading : ""}</p>
    {result?.success && <>
      <DetailView detail={result.data} purpose={purpose} pending={pending} onPurpose={applyPurpose} onNextPage={result.data.nextCursor && !moreError ? loadMore : undefined} />
      {moreError && <CollectionDetailAlert error={moreError} pending={pending} onRetry={retry} onReset={restart} />}
    </>}
    {result && !result.success && (
      <section aria-labelledby="collection-detail-error-title" className="space-y-3">
        <h2 id="collection-detail-error-title" className="text-subtitle font-bold">{t.providerCollections.detail}</h2>
        <CollectionDetailAlert error={result.error} pending={pending} onRetry={retry} />
      </section>
    )}
  </div>;
}
