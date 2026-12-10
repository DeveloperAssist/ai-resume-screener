"""
Resume HTML templates — 6 professional designs.

Ported from the original resume_generator.py. All template CSS and
layout builders live here.
"""

from __future__ import annotations

import re

# ── Google Fonts link ─────────────────────────────────────────────────────

_GOOGLE_FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&'
    'family=Playfair+Display:wght@400;500;600;700&family=JetBrains+Mono:wght@300;400;500;600&'
    'family=Raleway:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">'
)


# ── Helpers ───────────────────────────────────────────────────────────────

def _escape(text: str) -> str:
    return (text.replace("&", "&amp;").replace("<", "&lt;")
                .replace(">", "&gt;").replace('"', "&quot;"))


_BULLET_RE = re.compile(r"^[\s]*[•\-\*▸►◆●○■□▪▫⦿⁃]\s*")


def _render_desc(raw: str) -> str:
    if not raw:
        return ""
    lines = raw.split("\n")
    bullets: list[str] = []
    paras: list[str] = []
    for line in lines:
        s = line.strip()
        if not s:
            continue
        if _BULLET_RE.match(s):
            bullets.append(_escape(_BULLET_RE.sub("", s)))
        else:
            paras.append(_escape(s))
    if bullets:
        return '<ul class="desc-list">' + "".join(f"<li>{b}</li>" for b in bullets) + "</ul>"
    if paras:
        return '<p class="desc-text">' + " ".join(paras) + "</p>"
    return f'<p class="desc-text">{_escape(raw)}</p>'


def _exp_period(exp: dict) -> str:
    start = exp.get("start_year", "")
    end = exp.get("end_year", "Present") or "Present"
    return f"{start} – {end}" if start else ""


def _exp_grid(experience: list[dict]) -> str:
    if not experience:
        return '<p style="color:#bbb;font-size:13px;">Add your experience details.</p>'
    html = ""
    for exp in experience:
        title = _escape(exp.get("title", "") or "")
        company = _escape(exp.get("company", "") or "")
        period = _exp_period(exp)
        desc = _render_desc(exp.get("description", "") or "")
        display = title or company or period or "Position"
        co = company if title else ""
        html += f'''<div class="exp-item">
            <div class="exp-period">{period}</div>
            <div class="exp-details">
                <div class="title">{display}</div>
                {f'<div class="company">{co}</div>' if co else ''}
                {desc}
            </div>
        </div>'''
    return html


def _exp_stacked(experience: list[dict]) -> str:
    if not experience:
        return '<p style="color:#bbb;font-size:13px;">Add your experience details.</p>'
    html = ""
    for exp in experience:
        title = _escape(exp.get("title", "") or "")
        company = _escape(exp.get("company", "") or "")
        period = _exp_period(exp)
        desc = _render_desc(exp.get("description", "") or "")
        display = title or company or period or "Position"
        cp = " | ".join(p for p in [company if title else "", period] if p)
        html += f'''<div class="exp-item">
            <div class="exp-header"><div class="title">{display}</div></div>
            {f'<div class="company-period">{cp}</div>' if cp else ''}
            {desc}
        </div>'''
    return html


def _edu_html(education: list[dict], year_sep: bool = False) -> str:
    if not education:
        return '<p style="color:#bbb;font-size:13px;">Add your education details.</p>'
    html = ""
    for edu in education:
        degree = _escape(edu.get("degree", "") or "")
        field = _escape(edu.get("field", "") or "")
        inst = _escape(edu.get("institution", "") or "")
        year = edu.get("year", "")
        dt = f"{degree}{f' in {field}' if field else ''}"
        if not year_sep and year:
            dt += f" ({year})"
        html += f'''<div class="edu-item">
            <div class="degree">{dt}</div>
            {f'<div class="institution">{inst}</div>' if inst else ''}
            {f'<div class="year">{year}</div>' if year_sep and year else ''}
        </div>'''
    return html


def _skills(skills: list[str]) -> str:
    return "".join(f'<span class="skill-tag">{_escape(s)}</span>' for s in skills)


def _certs_section(certs: list[str]) -> str:
    if not certs:
        return ""
    items = "".join(f"<li>{_escape(c)}</li>" for c in certs)
    return f'<div class="section"><h2>Certifications</h2><ul class="cert-list">{items}</ul></div>'


def _langs_section(langs: list[str]) -> str:
    if not langs:
        return ""
    items = "".join(f"<li>{_escape(l)}</li>" for l in langs)
    return f'<div class="section"><h2>Languages</h2><ul class="lang-list">{items}</ul></div>'


# ── Template CSS ──────────────────────────────────────────────────────────

from templates.css import TEMPLATE_CSS  # noqa: E402


# ── Layout builders ──────────────────────────────────────────────────────

def _build_modern(d: dict) -> str:
    contact = "".join(f"<span>{p}</span>" for p in [d["email"], d["phone"], d["location"], d["linkedin"], d["website"]] if p)
    return f'''<div class="container">
    <div class="header">
        <div class="name-block"><h1>{d["name"]}</h1>{f'<div class="subtitle">{d["subtitle"]}</div>' if d["subtitle"] else ''}</div>
        <div class="contact-right">{contact}</div>
    </div>
    {f'<div class="section"><h2>About Me</h2><div class="summary">{d["summary"]}</div></div>' if d["summary"] else ''}
    <div class="section"><h2>Experience</h2>{_exp_grid(d["experience"])}</div>
    <div class="two-col">
        <div class="section"><h2>Education</h2>{_edu_html(d["education"], year_sep=True)}</div>
        <div>
            <div class="section"><h2>Skills</h2><div class="skills-grid">{_skills(d["skills"])}</div></div>
            {_certs_section(d["certifications"])}
            {_langs_section(d["languages"])}
        </div>
    </div>
</div>'''


def _build_creative(d: dict) -> str:
    initial = d["name"][0].upper() if d["name"] else "?"
    ci = []
    if d["email"]: ci.append(f'<li><span class="icon">&#9993;</span> {d["email"]}</li>')
    if d["phone"]: ci.append(f'<li><span class="icon">&#9742;</span> {d["phone"]}</li>')
    if d["location"]: ci.append(f'<li><span class="icon">&#9906;</span> {d["location"]}</li>')
    if d["linkedin"]: ci.append(f'<li><span class="icon">&#128279;</span> {d["linkedin"]}</li>')
    if d["website"]: ci.append(f'<li><span class="icon">&#127760;</span> {d["website"]}</li>')
    cert_items = "".join(f"<li>{_escape(c)}</li>" for c in d["certifications"])
    lang_items = "".join(f"<li>{_escape(l)}</li>" for l in d["languages"])
    return f'''<div class="container">
    <div class="sidebar">
        <div class="avatar">{initial}</div>
        <h2>Contact</h2><ul class="contact-list">{"".join(ci)}</ul>
        <h2>Education</h2>{_edu_html(d["education"], year_sep=True)}
        <h2>Skills</h2><div class="skills-grid">{_skills(d["skills"])}</div>
        {f'<h2>Certifications</h2><ul class="cert-list">{cert_items}</ul>' if d["certifications"] else ''}
        {f'<h2>Languages</h2><ul class="lang-list">{lang_items}</ul>' if d["languages"] else ''}
    </div>
    <div class="main">
        <div class="name-block"><h1>{d["name"]}</h1>{f'<div class="subtitle">{d["subtitle"]}</div>' if d["subtitle"] else ''}</div>
        {f'<div class="summary">{d["summary"]}</div>' if d["summary"] else ''}
        <div class="section"><h2>Experience</h2>{_exp_stacked(d["experience"])}</div>
    </div>
</div>'''


def _build_classic(d: dict) -> str:
    parts = d["name"].split()
    nf = parts[0] if len(parts) > 1 else ""
    nl = " ".join(parts[1:]) if len(parts) > 1 else d["name"]
    ci = []
    if d["email"]: ci.append(f'<span><span class="label">E</span> {d["email"]}</span>')
    if d["phone"]: ci.append(f'<span><span class="label">P</span> {d["phone"]}</span>')
    if d["location"]: ci.append(f'<span><span class="label">A</span> {d["location"]}</span>')
    # Classic experience: company on top
    eh = ""
    if not d["experience"]:
        eh = '<p style="color:#bbb;font-size:13px;">Add your experience details.</p>'
    else:
        for exp in d["experience"]:
            title = _escape(exp.get("title", "") or "")
            company = _escape(exp.get("company", "") or "")
            period = _exp_period(exp)
            desc = _render_desc(exp.get("description", "") or "")
            dc = company or title or "Company"
            tp = " | ".join(p for p in [title if company else "", period] if p)
            eh += f'''<div class="exp-item">
                <div class="company">{dc}</div>
                {f'<div class="title-period">{tp}</div>' if tp else ''}
                {desc}
            </div>'''
    sub_spaced = " ".join(c + " " for c in d["subtitle"].upper()).strip() if d["subtitle"] else ""
    return f'''<div class="container">
    <div class="header">
        {f'<div class="name-first">{" ".join(c + " " for c in nf.upper()).strip()}</div>' if nf else ''}
        <h1>{" ".join(c + " " for c in nl.upper()).strip()}</h1>
        <div class="title-bar">
            <div class="subtitle">{sub_spaced}</div>
            <div class="contact-right">{"".join(ci)}</div>
        </div>
    </div>
    {f'<div class="section"><h2>Profile</h2><div class="summary">{d["summary"]}</div></div>' if d["summary"] else ''}
    <div class="section"><h2>Experience</h2>{eh}</div>
    <div class="two-col">
        <div class="section"><h2>Skills</h2><div class="skills-grid">{_skills(d["skills"])}</div></div>
        <div>
            <div class="section"><h2>Education</h2>{_edu_html(d["education"], year_sep=True)}</div>
            {_certs_section(d["certifications"])}
            {_langs_section(d["languages"])}
        </div>
    </div>
</div>'''


def _build_tech(d: dict) -> str:
    contact = "".join(f"<span>{p}</span>" for p in [d["email"], d["phone"], d["location"], d["linkedin"], d["website"]] if p)
    return f'''<div class="container">
    <div class="header">
        <div class="name-block"><h1>{d["name"]}</h1>{f'<div class="subtitle">{d["subtitle"]}</div>' if d["subtitle"] else ''}</div>
        <div class="contact-right">{contact}</div>
    </div>
    {f'<div class="summary">{d["summary"]}</div>' if d["summary"] else ''}
    <div class="section"><h2>Skills</h2><div class="skills-grid">{_skills(d["skills"])}</div></div>
    <div class="section"><h2>Experience</h2>{_exp_stacked(d["experience"])}</div>
    <div class="section"><h2>Education</h2>{_edu_html(d["education"])}</div>
    {_certs_section(d["certifications"])}
    {_langs_section(d["languages"])}
</div>'''


def _build_elegant(d: dict) -> str:
    ci = []
    if d["phone"]: ci.append(f'<span><span class="label">M</span> {d["phone"]}</span>')
    if d["email"]: ci.append(f'<span><span class="label">@</span> {d["email"]}</span>')
    if d["website"] or d["linkedin"]: ci.append(f'<span><span class="label">W</span> {d["website"] or d["linkedin"]}</span>')
    if d["location"]: ci.append(f'<span><span class="label">A</span> {d["location"]}</span>')
    return f'''<div class="container">
    <div class="header">
        <div class="accent-bar"></div>
        <div class="header-content">
            <div class="name-block"><h1>{d["name"]}</h1>{f'<div class="subtitle">{d["subtitle"]}</div>' if d["subtitle"] else ''}</div>
            <div class="contact-right">{"".join(ci)}</div>
        </div>
    </div>
    {f'<div class="summary-section"><h2>Summary</h2><div class="summary-text">{d["summary"]}</div></div>' if d["summary"] else ''}
    <div class="body-two-col">
        <div class="col-main"><div class="section"><h2>Work Experience</h2>{_exp_stacked(d["experience"])}</div></div>
        <div class="col-side">
            <div class="section"><h2>Education</h2>{_edu_html(d["education"], year_sep=True)}</div>
            <div class="section"><h2>Skills</h2><div class="skills-grid">{_skills(d["skills"])}</div></div>
            {_certs_section(d["certifications"])}
            {_langs_section(d["languages"])}
        </div>
    </div>
</div>'''


def _build_fresh(d: dict) -> str:
    ci = []
    if d["phone"]: ci.append(f'<span><span class="icon">&#9742;</span> {d["phone"]}</span>')
    if d["email"]: ci.append(f'<span><span class="icon">&#9993;</span> {d["email"]}</span>')
    if d["location"]: ci.append(f'<span><span class="icon">&#9906;</span> {d["location"]}</span>')
    if d["linkedin"] or d["website"]: ci.append(f'<span><span class="icon">&#127760;</span> {d["linkedin"] or d["website"]}</span>')
    return f'''<div class="container">
    <div class="header">
        <div class="name-block"><h1>{d["name"]}</h1>{f'<div class="subtitle">{d["subtitle"]}</div>' if d["subtitle"] else ''}</div>
        <div class="contact-block">{"".join(ci)}</div>
    </div>
    {f'<div class="section"><h2>Career Objective</h2><div class="summary">{d["summary"]}</div></div>' if d["summary"] else ''}
    <div class="section"><h2>Experience</h2>{_exp_grid(d["experience"])}</div>
    <div class="two-col">
        <div class="section"><h2>Education</h2>{_edu_html(d["education"], year_sep=True)}</div>
        <div>
            <div class="section"><h2>Skills</h2><div class="skills-grid">{_skills(d["skills"])}</div></div>
            {_certs_section(d["certifications"])}
            {_langs_section(d["languages"])}
        </div>
    </div>
</div>'''


_BUILDERS = {
    "modern": _build_modern,
    "creative": _build_creative,
    "classic": _build_classic,
    "tech": _build_tech,
    "elegant": _build_elegant,
    "fresh": _build_fresh,
}


# ── Public API ────────────────────────────────────────────────────────────

def get_available_templates() -> list[dict]:
    return [
        {"id": "modern", "name": "Modern Clean", "description": "Clean layout with grid experience, horizontal rules", "color": "#2d3436"},
        {"id": "creative", "name": "Sidebar Professional", "description": "Two-column with dark sidebar for contact & skills", "color": "#2d3436"},
        {"id": "classic", "name": "Minimal Elegant", "description": "Ultra-clean design with wide letter-spacing", "color": "#999999"},
        {"id": "tech", "name": "Developer Dark", "description": "Dark theme with monospace font, terminal-style", "color": "#89b4fa"},
        {"id": "elegant", "name": "Executive Bold", "description": "Bold header with accent bar, two-column body", "color": "#2d3436"},
        {"id": "fresh", "name": "Corporate Blue", "description": "Blue accent section headers, structured layout", "color": "#1a5276"},
    ]


def render_template(template_id: str, data: dict) -> str:
    """Render a complete HTML resume from enhanced data dict."""
    css = TEMPLATE_CSS.get(template_id, TEMPLATE_CSS["modern"])
    builder = _BUILDERS.get(template_id, _build_modern)

    # Normalize data with defaults
    d = {
        "name": _escape(data.get("name") or "Your Name"),
        "subtitle": _escape(data.get("subtitle") or ""),
        "email": _escape(data.get("email") or ""),
        "phone": _escape(data.get("phone") or ""),
        "location": _escape(data.get("location") or ""),
        "linkedin": _escape(data.get("linkedin") or ""),
        "website": _escape(data.get("website") or ""),
        "summary": _escape(data.get("summary") or ""),
        "skills": data.get("skills") or [],
        "experience": data.get("experience") or [],
        "education": data.get("education") or [],
        "certifications": data.get("certifications") or [],
        "languages": data.get("languages") or [],
    }

    head = (
        f'<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">'
        f'<meta name="viewport" content="width=device-width,initial-scale=1.0">'
        f'<title>{d["name"]} - Resume</title>{_GOOGLE_FONTS}<style>{css}</style></head><body>'
    )
    return head + builder(d) + "</body></html>"
