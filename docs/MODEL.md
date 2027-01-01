# Model contract

parse(text) returns {ok,rows}, or {ok:false,at,reason,rows:[]} with zero-based UTF-16 offset. Input ceiling4096 code units. Empty source has no records. Fields are literal; trailing commas create empty fields; trailing newline does not produce extra record. Quoted line breaks are preserved. No header inference. report(rows) counts all records, max columns, total fields, widths and raggedness. The view caps 100 rows × 40 columns and does not alter receipts.
