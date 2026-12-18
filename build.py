"""Generate the two static pages with Python 3.9+ and the standard library."""
import json
from html import escape as e
from pathlib import Path
from string import Template

ROOT = Path(__file__).resolve().parent
papers = json.loads((ROOT / "publications.json").read_text(encoding="utf8"))
papers.sort(key=lambda p: -p["year"])
assert len({p["id"] for p in papers}) == len(papers)
for p in papers:
    assert "Zhenhua Tang" in p["authors"] or (p.get("accepted") and not p["authors"])
    assert not p.get("img") or (ROOT / p["img"]).is_file()
    assert all(url.startswith("https://") for url in p["links"].values())

venues = {
    "AAAI": "Proceedings of the AAAI Conference on Artificial Intelligence",
    "ICML": "Proceedings of the 43rd International Conference on Machine Learning",
    "ACM MM": "Proceedings of the ACM International Conference on Multimedia",
    "IEEE TIP": "IEEE Transactions on Image Processing",
    "IEEE TED": "IEEE Transactions on Electron Devices",
    "PRCV": "Pattern Recognition and Computer Vision",
    "PRICAI": "PRICAI 2024: Trends in Artificial Intelligence",
    "CVPR": "Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition",
    "IJCNN": "International Joint Conference on Neural Networks",
    "IEEE TMM": "IEEE Transactions on Multimedia",
    "IEEE TCSVT": "IEEE Transactions on Circuits and Systems for Video Technology",
    "ACML": "Proceedings of the Eleventh Asian Conference on Machine Learning",
}


def bibtex(p):
    year = p.get("issue_year", p["year"])
    kind, field = ("article", "journal") if p["kind"] == "journal" else ("inproceedings", "booktitle")
    key = p["authors"][0].split()[-1].lower() + str(year) + p["id"].replace("-", "")
    fields = dict(title="{" + p["title"] + "}", author=" and ".join(p["authors"]))
    fields[field] = venues.get(p["venue"], p["venue"])
    fields["year"] = year
    for attr in ("volume", "number", "pages", "doi"):
        if attr in p:
            fields[attr] = p[attr]
    if p.get("accepted"):
        fields["note"] = "Accepted"
    fields["url"] = next(iter(p["links"].values()))
    body = ",\n".join("  " + k + " = {" + str(v) + "}" for k, v in fields.items())
    return "@" + kind + "{" + key + ",\n" + body + "\n}"


def actions(p):
    return "".join(f'<a href="{e(url)}">{e(label)} <span aria-hidden="true">↗</span></a>'
                   for label, url in p["links"].items())


def figure(p, featured=False):
    if not p.get("img"):
        return ""
    title = e(p["title"])
    load = 'loading="eager" fetchpriority="high"' if featured else 'loading="lazy" decoding="async"'
    return f'<button class="fig" aria-label="Enlarge figure for {title}"><img {load} alt="{title}" src="{e(p["img"])}"></button>'


def feature(p):
    name, heading, summary = map(e, p["feature"])
    return f"""<article class="work">
  {figure(p, featured=True)}
  <div><div class="meta">{e(p["venue"])} {p["year"]} &nbsp; · &nbsp; {name}</div>
    <h3><a href="#{p['id']}">{heading}</a></h3>
    <p>{summary}</p><div class="actions">{actions(p)}<a href="#{p['id']}">Details ↓</a></div>
  </div>
</article>"""


def publication(p, cv=False):
    names = []
    for i, author in enumerate(p["authors"]):
        name = e(author)
        if author == "Zhenhua Tang":
            name = "<b>" + name + ("*" if p.get("corresponding") else "") + "</b>"
        if p.get("profiles"):
            name = f'<a href="{e(p["profiles"][i])}">{name}</a>'
        names.append(name)
    title = e(p["title"])
    url = e(next(iter(p["links"].values()), ""))
    heading = f'<a href="{url}">{title}</a>' if url else title
    resources = ""
    if p["authors"] and url:
        resources = f'<div class="actions">{actions(p)}<button class="cite" aria-label="Show BibTeX for {title}">BibTeX</button></div><template>{e(bibtex(p))}</template>'
    elif url:
        resources = f'<div class="actions">{actions(p)}</div>'
    thumb = "" if cv else figure(p)
    if not cv and not thumb:
        thumb = f'<div class="journal-mark">{e(p["venue"])}<span>{p["year"]}</span></div>'
    role = "First author" if p["authors"][:1] == ["Zhenhua Tang"] else ""
    if p.get("corresponding"):
        role = "* Corresponding author"
    venue = e(p["venue"]) + " " + str(p["year"])
    if p.get("accepted"):
        venue += " · Accepted"
    if "issue_year" in p:
        venue += f' online · {p["issue_year"]} issue'
    if not cv and not p.get("img"):
        venue = f'{p["year"]} online · {p["issue_year"]} issue' if "issue_year" in p else ""
    note = f'<span class="role-note">{role}</span>' if role else ""
    if venue and note:
        note = " &nbsp; " + note
    return f"""<article id="{p['id']}" class="pub-item" data-year="{p['year']}" data-kind="{e(p['kind'])}" data-topic="{e(p['topic'])}" data-selected="{int(p.get('selected',False))}">
  {thumb}<div class="citation">
    <div class="meta">{venue}{note}</div>
    <h3>{heading}</h3>
    <p class="authors">{", ".join(names)}</p>
    {resources}
  </div>
</article>"""


def options(items):
    return "".join(f'<option value="{e(str(i))}">{e(str(i))}</option>' for i in items)


def render(name, **values):
    return Template((ROOT / "templates" / name).read_text(encoding="utf8")).substitute(values)


def build(cv):
    filename = "cv.html" if cv else "index.html"
    content = render(filename, experience=render("experience.html"),
                     count=len(papers), lead_count=sum(p["authors"][:1] == ["Zhenhua Tang"] or
                                                     bool(p.get("corresponding")) for p in papers),
                     features="\n".join(feature(p) for p in papers if p.get("feature")),
                     years=options(sorted({p["year"] for p in papers}, reverse=True)),
                     topics=options(sorted({p["topic"] for p in papers})),
                     publications="\n".join(publication(p, cv) for p in papers))
    html = render("page.html", title="English CV" if cv else "Research", body="cv" if cv else "home",
                  path=filename if cv else "", content=content,
                  extras="" if cv else '<script defer src="site-config.js"></script>\n<script defer src="visitors.js"></script>')
    (ROOT / filename).write_text(html, encoding="utf8")


if __name__ == "__main__":
    build(False)
    build(True)
