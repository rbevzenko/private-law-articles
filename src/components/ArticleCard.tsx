import { typeset } from "@/lib/typography";
import { Fragment, useState } from "react";
import { Bookmark, Pencil, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { topicLabel } from "@/lib/catalog";
import { Article } from "@/data/articles";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteArticle } from "@/hooks/useArticleMutations";
import BibliographyListDialog from "@/components/BibliographyListDialog";
import EditArticleDialog from "@/components/EditArticleDialog";

interface ArticleCardProps {
  article: Article;
  saved: boolean;
  onSave: () => void;
  onAuthor: (author: string) => void;
  onTopic: (topic: string) => void;
  canEdit?: boolean;
}

const ArticleCard = ({ article, saved, onSave, onAuthor, onTopic, canEdit = false }: ArticleCardProps) => {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteArticle = useDeleteArticle();

  const monthMap: Record<string, string> = {
    'январь': '1', 'февраль': '2', 'март': '3', 'апрель': '4',
    'май': '5', 'июнь': '6', 'июль': '7', 'август': '8',
    'сентябрь': '9', 'октябрь': '10', 'ноябрь': '11', 'декабрь': '12',
    'января': '1', 'февраля': '2', 'марта': '3', 'апреля': '4',
    'мая': '5', 'июня': '6', 'июля': '7', 'августа': '8',
    'сентября': '9', 'октября': '10', 'ноября': '11', 'декабря': '12',
  };

  const formatIssue = (issue: string) => {
    const lower = issue.toLowerCase().trim();
    const num = monthMap[lower];
    if (num) return `№ ${num}`;
    return issue.startsWith("№") ? issue : `№ ${issue}`;
  };

  const citation = [
    article.journal,
    article.year,
    article.issue && formatIssue(article.issue),
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <>
      <article className="publication">
        <button className="bookmark" aria-label={saved ? "Убрать из избранного" : "В избранное"}
          aria-pressed={saved} onClick={onSave}>
          <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
        </button>
        <Dialog>
          <h3><DialogTrigger className="publication-title">{typeset(article.title)}</DialogTrigger></h3>
          <DialogContent aria-describedby={undefined} className="catalog-theme max-h-[85dvh] w-[94%] overflow-y-auto rounded-xl">
            <DialogTitle className="pr-5 text-left text-xl leading-snug">{typeset(article.title)}</DialogTitle>
            <p>{typeset(article.authors.join(", "))}</p>
            <p>{typeset(citation)}</p>
            {article.section && <p className="text-sm text-muted-foreground">{typeset(article.section)}</p>}
            {article.topics.length > 0 && <p className="text-sm">{typeset(article.topics.join(" · "))}</p>}
            <BibliographyListDialog articles={[article]} />
          </DialogContent>
        </Dialog>
        <div className="byline">
          {article.authors.length > 0 && (
            <span>
              {article.authors.map((name, i) => (
                <Fragment key={i}>
                  {i > 0 && ", "}
                  {name === "Автор не указан" ? name : (
                    <button className="font-semibold text-primary hover:underline" onClick={() => onAuthor(name)}>{typeset(name)}</button>
                  )}
                </Fragment>
              ))}
            </span>
          )}
          <span>{typeset(citation)}</span>
        </div>
        {article.topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[...new Set(article.topics.map(topicLabel))].map(topic => (
              <button key={topic} className="catalog-tag" onClick={() => onTopic(topic)}>{typeset(topic)}</button>
            ))}
          </div>
        )}
        {/* Action buttons */}
        {canEdit && (
          <div className="mt-2 flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setEditOpen(true)}
              title="Редактировать"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={() => setDeleteOpen(true)}
              title="Удалить"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </article>
      {editOpen && <EditArticleDialog article={article} open={editOpen} onOpenChange={setEditOpen} />}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить статью?</AlertDialogTitle>
            <AlertDialogDescription>
              «{typeset(article.title)}» будет удалена без&nbsp;возможности восстановления.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteArticle.mutate(article.id)}
            >
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ArticleCard;
