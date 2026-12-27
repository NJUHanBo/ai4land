# 批量任务完成清单与本地目录速查

两段零依赖 Python 小脚本，解决跑大批量地学任务时最常见的两件烦心事：跑到一半断掉怎么接着算，以及几个月前存进硬盘或服务器的文件怎么快速找回来。

## 1. `checkpoint_runner.py` — 断了从上次停下的地方接着算

每跑完一个空间切片、县域或文档，往 JSONL 清单里追加一行记录；重跑时自动跳过已经完成的单元。

```bash
python3 checkpoint_runner.py --self-test
```

## 2. `catalog_search.py` — 给服务器或移动硬盘留一份本地目录

在存放大数据的机器上扫出一份极轻的 `.tsv` 清单拷回自己电脑，以后本地按关键词一秒查清文件存不存在、多大、在哪个子目录。

```bash
python3 catalog_search.py --self-test
python3 catalog_search.py scan /path/to/archive --out my_archive.tsv
python3 catalog_search.py search my_archive.tsv county v3
```
