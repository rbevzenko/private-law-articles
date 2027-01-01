begin;
-- Run in a transaction and roll back. Never insert test data in the live table.
create temporary table topic_test (id int primary key,title text,topics text[] default '{}') on commit drop;
create trigger test_classifier before insert on topic_test for each row execute function catalog_index.on_article_insert();
insert into topic_test (id,title) values
 (1,'О снижении договорной неустойки'),
 (2,'Правовые проблемы залога в силу закона'),
 (3,'Символическое предоставление в частном праве'),
 (4,'Договоры о'),
 (5,'Облака над морем'),
 (6,'Залог успеха'),
 (7,'Особенности выселения из жилых помещений'),
 (8,'Право на ежегодный оплачиваемый отпуск'),
 (9,'Субсидиарная ответственность контролирующих лиц при банкротстве'),
 (10,'Договорная неустойка за просрочку должника'),
 (11,'Ответственность за вмешательство в договорные отношения'),
 (12,'Если должник опоздал с платежом'),
 (13,'Символическое предоставление в частном праве (часть вторая)'),
 (14,'Залог доли в уставном капитале ООО'),
 (15,'Новые аспекты правового режима земельных участков');
insert into topic_test values(16,'Залог товаров в обороте',array['Ручная рубрика']);
update topic_test set topics=array['Моя правка'] where id=10;
insert into topic_test (id,title) values (10,'Конкуренция исков') on conflict do nothing;
do $check$
begin
  if exists (select from catalog_index.editorial where catalog_index.classify(title_key) is distinct from topics)
    or exists (select from topic_test where
      (id=1 and (not topics @> array['Неустойка','Ответственность за нарушение обязательств','Снижение неустойки'] or 'Обеспечение обязательств'=any(topics)))
      or (id=2 and topics <> array['Вещное право','Залог','Основания возникновения залога','Залог в силу закона'])
      or (id in (3,13) and topics <> array['Общая часть обязательственного права','Дарение','Смешанное дарение','Купля-продажа','Сделки','Символическое предоставление'])
      or (id=4 and topics <> '{}') or (id=5 and topics[1] <> 'Общие обзоры, хроника и библиография')
      or (id=6 and 'Залог'=any(topics)) or (id=16 and topics <> array['Ручная рубрика'])
      or (id=10 and topics <> array['Моя правка'])
      or (id=7 and not topics @> array['Жилищное право','Выселение'])
      or (id=8 and not topics @> array['Трудовое право','Ежегодный оплачиваемый отпуск'])
      or (id=14 and not topics @> array['Вещное право','Залог','Залог долей','Корпоративное право'])
      or (id=15 and not topics @> array['Земельное право','Земельный участок'])
      or (id=9 and not topics @> array['Банкротство','Субсидиарная ответственность'])
      or (id=11 and not topics @> array['Деликтное право','Общая часть договорного права'])
      or (id=12 and not topics @> array['Просрочка должника'])
    ) then raise exception 'Unexpected article classification'; end if;
end $check$;
rollback;
