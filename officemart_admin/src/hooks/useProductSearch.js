import axios from "axios";
import { useEffect, useState } from "react";
import api from "../api/axiosClient.js";

export default function useProductSearch(params, reloadKey = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/products", {
          params: {
            q: params.q || undefined,
            category: params.category || undefined,
            status: params.status || undefined,
            page: params.page || 1,
            limit: 10,
          },
          signal: controller.signal,
        });
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        if (axios.isCancel(err)) {
          return;
        }
        setError(err.response?.data?.message || "Lỗi tải dữ liệu");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [params.q, params.category, params.status, params.page, reloadKey]);

  return { data, setData, total, loading, error };
}
