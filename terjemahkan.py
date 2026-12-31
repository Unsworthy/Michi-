import json
import argostranslate.package as pkg
import argostranslate.translate as tr
import argostranslate.sbd as sbd

# lewati pemecah kalimat: teks dikirim utuh
for cls in list(vars(sbd).values()):
    if isinstance(cls, type) and "split_sentences" in cls.__dict__:
        cls.split_sentences = lambda self, text: [text]

pkg.update_package_index()
model = next(p for p in pkg.get_available_packages()
             if p.from_code == "en" and p.to_code == "id")
pkg.install_from_path(model.download())

path = "public/data.json"
data = json.load(open(path, encoding="utf-8"))

def save():
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

for level in ["N5", "N4", "N3", "N2", "N1"]:
    for key, at in (("v", 4), ("k", 3)):
        for n, row in enumerate(data[level][key]):
            row += [""] * (at + 1 - len(row))
            if not row[at]:  # terjemahan yang sudah ada tidak ditimpa
                row[at] = tr.translate(row[2], "en", "id")
            if n % 100 == 0:
                save()
                print(level, key, n)
save()
print("Selesai")