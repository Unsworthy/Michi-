import json, re

path = "public/data.json"
data = json.load(open(path, encoding="utf-8"))
json.dump(data, open("data-cadangan.json", "w", encoding="utf-8"), ensure_ascii=False)

aneh = re.compile(r"lafal|yaitu|allah|nashab|badal|mahall|firman|mereka|\.$", re.I)
jumlah = 0

for level in ["N5", "N4", "N3", "N2", "N1"]:
    for key, at in (("v", 4), ("k", 3)):
        for row in data[level][key]:
            if len(row) <= at or not row[at]:
                continue
            en, indo = row[2], row[at]
            if len(indo) > len(en) * 2 + 12 or aneh.search(indo):
                print(level, en, "->", indo[:60])
                row[at] = ""
                jumlah += 1

json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("Dibersihkan:", jumlah)