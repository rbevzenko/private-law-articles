import { typeset } from "@/lib/typography";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useDeleteArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("articles").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["articles"] });
      qc.invalidateQueries({ queryKey: ["article-topics"] });
      qc.invalidateQueries({ queryKey: ["article-journals"] });
      toast.success("Статья удалена");
    },
    onError: (e: Error) => toast.error(typeset(e.message)),
  });
}

export interface UpdateArticleInput {
  id: string;
  title: string;
  authors: string[];
  journal: string;
  year: number;
  issue?: string | null;
  section?: string | null;
  topics: string[];
  url?: string | null;
}

export function useUpdateArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateArticleInput) => {
      const { data: updated, error } = await supabase
        .from("articles")
        .update(data)
        .eq("id", id)
        .select("id");
      if (error) throw error;
      if (!updated || updated.length === 0) {
        throw new Error("Нет прав для редактирования. Войдите как администратор.");
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["articles"] });
      qc.invalidateQueries({ queryKey: ["article-topics"] });
      qc.invalidateQueries({ queryKey: ["article-journals"] });
      toast.success("Статья обновлена");
    },
    onError: (e: Error) => toast.error(typeset(e.message)),
  });
}

export interface CreateArticleInput {
  title: string;
  authors: string[];
  journal: string;
  year: number;
  issue?: string | null;
  section?: string | null;
  topics: string[];
  url?: string | null;
}

export function useCreateArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateArticleInput) => {
      const { error } = await supabase.from("articles").insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["articles"] });
      qc.invalidateQueries({ queryKey: ["article-topics"] });
      qc.invalidateQueries({ queryKey: ["article-journals"] });
      toast.success("Статья создана");
    },
    onError: (e: Error) => toast.error(typeset(e.message)),
  });
}
