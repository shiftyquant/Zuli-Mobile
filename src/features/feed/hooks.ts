import { useCallback, useEffect, useRef, useState } from "react";
import { getFeed } from "./api";
import type { FeedItem } from "./types";

export function useFeed() {
  const [data, setData] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchPage = useCallback(async (pageToLoad: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getFeed(pageToLoad);
      if (!isMounted.current) return;
      setData((prev) =>
        pageToLoad === 1 ? response.items : [...prev, ...response.items]
      );
      setPage(response.page);
      setHasMore(response.page < response.totalPages);
    } catch (err) {
      if (!isMounted.current) return;
      setError(err instanceof Error ? err.message : "Failed to load feed");
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPage(page + 1);
    }
  }, [loading, hasMore, page, fetchPage]);

  const refresh = useCallback(() => {
    setData([]);
    setHasMore(true);
    fetchPage(1);
  }, [fetchPage]);

  return { data, loading, error, page, hasMore, loadMore, refresh };
}
