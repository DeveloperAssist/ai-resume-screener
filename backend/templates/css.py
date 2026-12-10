"""All template CSS — one dict, six designs."""

TEMPLATE_CSS: dict[str, str] = {}

# ── MODERN ────────────────────────────────────────────────────────────────
TEMPLATE_CSS["modern"] = """
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', 'Segoe UI', sans-serif; color: #2d3436; margin: 0;
       padding: 48px; background: #fff; line-height: 1.55; font-size: 14px; }
.container { max-width: 780px; margin: 0 auto; }
.header { display: flex; justify-content: space-between; align-items: flex-start;
          flex-wrap: wrap; gap: 16px; padding-bottom: 20px;
          border-bottom: 3px solid #2d3436; margin-bottom: 28px; }
.header .name-block h1 { font-size: 38px; font-weight: 800; text-transform: uppercase;
                         letter-spacing: 1px; line-height: 1.1; margin-bottom: 2px; }
.header .name-block .subtitle { font-size: 13px; font-weight: 500; color: #636e72;
                                text-transform: uppercase; letter-spacing: 3px; }
.header .contact-right { text-align: right; font-size: 12.5px; color: #636e72; line-height: 2; }
.header .contact-right span { display: block; }
.section { margin-bottom: 24px; }
.section h2 { font-size: 13px; font-weight: 700; text-transform: uppercase;
              letter-spacing: 4px; color: #2d3436; padding-bottom: 8px;
              border-bottom: 1.5px solid #dfe6e9; margin-bottom: 16px; }
.summary { font-size: 13.5px; color: #636e72; line-height: 1.7; margin-bottom: 26px; }
.exp-item { display: grid; grid-template-columns: 130px 1fr; gap: 20px;
            margin-bottom: 18px; padding-bottom: 18px; border-bottom: 1px solid #f1f2f6; }
.exp-item:last-child { border-bottom: none; }
.exp-period { font-size: 12.5px; color: #b2bec3; font-weight: 600; padding-top: 2px; }
.exp-details .title { font-weight: 700; font-size: 15px; color: #2d3436; text-transform: uppercase; }
.exp-details .company { font-size: 13px; color: #636e72; margin-bottom: 4px; }
.desc-list { list-style: none; padding: 0; margin-top: 6px; }
.desc-list li { font-size: 13px; color: #636e72; padding: 2px 0; padding-left: 14px;
                position: relative; line-height: 1.55; }
.desc-list li::before { content: "•"; position: absolute; left: 0; color: #b2bec3; }
.desc-text { font-size: 13px; color: #636e72; margin-top: 4px; line-height: 1.55; }
.skills-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.skill-tag { background: #f1f2f6; color: #2d3436; padding: 5px 14px; border-radius: 3px;
             font-size: 12.5px; font-weight: 500; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 24px; }
.edu-item { margin-bottom: 12px; }
.edu-item .degree { font-weight: 700; font-size: 14px; text-transform: uppercase; }
.edu-item .institution { color: #636e72; font-size: 13px; }
.edu-item .year { color: #b2bec3; font-size: 12.5px; font-weight: 600; }
.cert-list { list-style: none; padding: 0; }
.cert-list li { padding: 4px 0; font-size: 13px; color: #636e72; }
.cert-list li::before { content: "— "; color: #b2bec3; }
.lang-list { list-style: none; padding: 0; }
.lang-list li { padding: 4px 0; font-size: 13px; color: #636e72; }
.lang-list li::before { content: "● "; color: #b2bec3; font-size: 8px; }
@media print { body { padding: 24px; } }
"""

# ── CREATIVE ──────────────────────────────────────────────────────────────
TEMPLATE_CSS["creative"] = """
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', 'Segoe UI', sans-serif; color: #2d3436; margin: 0;
       padding: 0; background: #e9ecef; line-height: 1.55; font-size: 14px; }
.container { max-width: 860px; margin: 24px auto; display: grid;
             grid-template-columns: 270px 1fr; background: #fff;
             box-shadow: 0 4px 24px rgba(0,0,0,0.08); overflow: hidden; }
.sidebar { background: #2d3436; color: #dfe6e9; padding: 40px 24px; }
.sidebar .avatar { width: 80px; height: 80px; border-radius: 50%; background: #636e72;
                   margin: 0 auto 20px; display: flex; align-items: center;
                   justify-content: center; font-size: 32px; font-weight: 700;
                   color: #fff; letter-spacing: 1px; }
.sidebar h2 { font-size: 10px; text-transform: uppercase; letter-spacing: 4px;
              color: #b2bec3; margin: 28px 0 12px 0; padding-bottom: 8px;
              border-bottom: 1px solid #636e72; font-weight: 600; }
.sidebar .contact-list { list-style: none; padding: 0; font-size: 12.5px; line-height: 2.2; }
.sidebar .contact-list li { display: flex; align-items: center; gap: 10px; color: #dfe6e9; }
.sidebar .contact-list .icon { font-size: 14px; width: 18px; text-align: center; color: #b2bec3; }
.sidebar .edu-item { margin-bottom: 14px; }
.sidebar .edu-item .degree { font-weight: 600; font-size: 13px; color: #fff; }
.sidebar .edu-item .institution { font-size: 12px; color: #b2bec3; }
.sidebar .edu-item .year { font-size: 11px; color: #636e72; }
.sidebar .skills-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.sidebar .skill-tag { font-size: 12px; padding: 4px 12px; border-radius: 3px;
                      background: #636e72; color: #dfe6e9; }
.main { padding: 40px 36px; }
.main .name-block { margin-bottom: 8px; }
.main .name-block h1 { font-size: 32px; font-weight: 700; color: #2d3436;
                       letter-spacing: 2px; text-transform: uppercase; }
.main .name-block .subtitle { font-size: 13px; color: #636e72; text-transform: uppercase;
                              letter-spacing: 3px; font-weight: 500; }
.main .summary { font-size: 13.5px; color: #636e72; line-height: 1.7; margin: 20px 0 28px;
                 padding-bottom: 20px; border-bottom: 1px solid #dfe6e9; }
.section { margin-bottom: 24px; }
.section h2 { font-size: 12px; font-weight: 700; text-transform: uppercase;
              letter-spacing: 4px; color: #2d3436; margin-bottom: 16px; }
.exp-item { margin-bottom: 20px; }
.exp-item .title { font-weight: 700; font-size: 15px; color: #2d3436; text-transform: uppercase; }
.exp-item .company-period { font-size: 12.5px; color: #b2bec3; }
.desc-list { list-style: none; padding: 0; margin-top: 8px; }
.desc-list li { font-size: 13px; color: #636e72; padding: 2px 0 2px 14px;
                position: relative; line-height: 1.55; }
.desc-list li::before { content: "•"; position: absolute; left: 0; color: #b2bec3; }
.desc-text { font-size: 13px; color: #636e72; margin-top: 4px; line-height: 1.55; }
.cert-list { list-style: none; padding: 0; font-size: 13px; }
.cert-list li { padding: 3px 0; color: #dfe6e9; }
.cert-list li::before { content: "✦ "; font-size: 10px; color: #b2bec3; }
.lang-list { list-style: none; padding: 0; }
.lang-list li { padding: 3px 0; font-size: 12.5px; color: #dfe6e9; }
.lang-list li::before { content: "○ "; color: #b2bec3; font-size: 10px; }
@media print {
    body { background: #fff; }
    .container { box-shadow: none; margin: 0; }
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
"""

# ── CLASSIC ───────────────────────────────────────────────────────────────
TEMPLATE_CSS["classic"] = """
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Raleway', 'Inter', sans-serif; color: #1a1a1a; margin: 0;
       padding: 56px 48px; background: #fff; line-height: 1.6; font-size: 14px; }
.container { max-width: 760px; margin: 0 auto; }
.header { margin-bottom: 12px; }
.header .name-first { font-size: 14px; font-weight: 400; text-transform: uppercase;
                      letter-spacing: 12px; color: #999; margin-bottom: 2px; }
.header h1 { font-size: 48px; font-weight: 700; text-transform: uppercase;
             letter-spacing: 3px; line-height: 1; margin-bottom: 12px; }
.header .title-bar { display: flex; justify-content: space-between; align-items: center;
                     padding: 10px 0; border-top: 2px solid #1a1a1a; border-bottom: 1px solid #ddd; }
.header .subtitle { font-size: 11px; font-weight: 500; text-transform: uppercase;
                    letter-spacing: 8px; color: #666; }
.header .contact-right { font-size: 11.5px; color: #666; line-height: 1.7; text-align: right; }
.header .contact-right span { display: block; }
.header .contact-right .label { font-weight: 600; color: #1a1a1a; margin-right: 6px;
                                 display: inline-block; width: 14px; text-align: center; }
.section { margin: 32px 0; }
.section h2 { font-size: 12px; font-weight: 600; text-transform: uppercase;
              letter-spacing: 8px; color: #1a1a1a; margin-bottom: 20px; }
.summary { font-size: 13.5px; color: #555; line-height: 1.75; margin: 24px 0; }
.exp-item { margin-bottom: 24px; }
.exp-item .company { font-weight: 700; font-size: 14px; text-transform: uppercase;
                     letter-spacing: 1px; color: #1a1a1a; }
.exp-item .title-period { font-size: 12.5px; color: #888; margin-bottom: 6px; }
.desc-list { list-style: none; padding: 0; margin-top: 8px; }
.desc-list li { font-size: 13px; color: #555; padding: 3px 0 3px 16px; position: relative;
                line-height: 1.55; }
.desc-list li::before { content: ""; width: 4px; height: 4px; border-radius: 50%;
                        background: #ccc; position: absolute; left: 0; top: 10px; }
.desc-text { font-size: 13px; color: #555; margin-top: 6px; line-height: 1.6; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; }
.skills-grid { display: flex; flex-direction: column; gap: 0; }
.skill-tag { font-size: 13px; color: #555; padding: 5px 0; border-bottom: 1px solid #f0f0f0; }
.skill-tag:last-child { border-bottom: none; }
.edu-item { margin-bottom: 14px; }
.edu-item .degree { font-weight: 700; font-size: 13.5px; text-transform: uppercase;
                    letter-spacing: 0.5px; }
.edu-item .institution { color: #888; font-size: 12.5px; }
.edu-item .year { color: #bbb; font-size: 12px; }
.cert-list { list-style: none; padding: 0; font-size: 13px; }
.cert-list li { padding: 4px 0; color: #555; }
.lang-list { list-style: none; padding: 0; }
.lang-list li { padding: 4px 0; font-size: 13px; color: #555; }
@media print { body { padding: 24px; } }
"""

# ── TECH ──────────────────────────────────────────────────────────────────
TEMPLATE_CSS["tech"] = """
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'JetBrains Mono', 'Consolas', monospace; color: #cdd6f4; margin: 0;
       padding: 40px; background: #1e1e2e; line-height: 1.6; font-size: 13px; }
.container { max-width: 820px; margin: 0 auto; background: #181825;
             border: 1px solid #313244; border-radius: 12px; padding: 36px;
             box-shadow: 0 8px 32px rgba(0,0,0,0.3); }
.header { display: flex; justify-content: space-between; align-items: flex-start;
          flex-wrap: wrap; border-bottom: 2px solid #45475a; padding-bottom: 20px;
          margin-bottom: 28px; }
.header .name-block h1 { font-size: 26px; font-weight: 600; color: #89b4fa; }
.header .name-block .subtitle { font-size: 12px; color: #a6adc8; margin-top: 2px; }
.header .contact-right { font-size: 12px; color: #a6adc8; text-align: right; line-height: 2; }
.header .contact-right span { display: block; }
.header .contact-right span::before { content: "→ "; color: #a6e3a1; }
.section { margin-bottom: 26px; }
.section h2 { font-size: 13px; color: #a6e3a1; margin-bottom: 14px; letter-spacing: 1px; }
.section h2::before { content: "## "; color: #585b70; }
.summary { font-size: 12.5px; color: #bac2de; line-height: 1.7; margin-bottom: 26px;
           padding: 16px; background: #11111b; border-radius: 8px;
           border-left: 3px solid #89b4fa; }
.skills-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.skill-tag { background: #313244; color: #cdd6f4; padding: 5px 14px; border-radius: 6px;
             font-size: 12px; border: 1px solid #45475a; }
.exp-item { margin-bottom: 18px; padding: 16px; background: #11111b;
            border-radius: 8px; border-left: 3px solid #45475a; }
.exp-item .title { font-weight: 600; color: #f9e2af; font-size: 14px; }
.exp-item .company-period { color: #585b70; font-size: 12px; margin-bottom: 4px; }
.desc-list { list-style: none; padding: 0; margin-top: 8px; }
.desc-list li { font-size: 12.5px; color: #bac2de; padding: 2px 0 2px 16px;
                position: relative; line-height: 1.55; }
.desc-list li::before { content: "▸"; position: absolute; left: 0; color: #a6e3a1; }
.desc-text { font-size: 12.5px; color: #bac2de; margin-top: 4px; line-height: 1.55; }
.edu-item { margin-bottom: 12px; padding: 12px 16px; background: #11111b; border-radius: 8px; }
.edu-item .degree { color: #f9e2af; font-weight: 600; font-size: 13px; }
.edu-item .institution { color: #a6adc8; font-size: 12px; }
.cert-list { list-style: none; padding: 0; }
.cert-list li { padding: 6px 12px; background: #11111b; border-radius: 6px;
                margin-bottom: 6px; font-size: 12.5px; }
.cert-list li::before { content: "[✓] "; color: #a6e3a1; }
.lang-list { list-style: none; padding: 0; }
.lang-list li { padding: 6px 12px; background: #11111b; border-radius: 6px;
                margin-bottom: 6px; font-size: 12.5px; color: #cdd6f4; }
.lang-list li::before { content: "› "; color: #89b4fa; }
@media print {
    body { background: #fff; color: #1a1a1a; padding: 24px; }
    .container { background: #fff; border-color: #ddd; box-shadow: none; }
    .header .name-block h1 { color: #2563eb; }
    .section h2 { color: #16a34a; }
    .skill-tag { background: #f1f5f9; color: #1a1a1a; border-color: #e2e8f0; }
    .exp-item, .edu-item, .cert-list li, .summary { background: #f8fafc; border-color: #e2e8f0; }
    .exp-item .title, .edu-item .degree { color: #92400e; }
}
"""

# ── ELEGANT ───────────────────────────────────────────────────────────────
TEMPLATE_CSS["elegant"] = """
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', 'Segoe UI', sans-serif; color: #1a1a1a; margin: 0;
       padding: 0; background: #f5f5f5; line-height: 1.55; font-size: 14px; }
.container { max-width: 860px; margin: 24px auto; background: #fff;
             box-shadow: 0 2px 16px rgba(0,0,0,0.06); }
.header { display: flex; gap: 0; }
.header .accent-bar { width: 8px; background: #2d3436; flex-shrink: 0; }
.header .header-content { padding: 36px 40px; flex: 1; display: flex;
                          justify-content: space-between; align-items: flex-start; flex-wrap: wrap; }
.header .name-block h1 { font-size: 28px; font-weight: 800; text-transform: uppercase;
                         letter-spacing: 1px; line-height: 1.15; }
.header .name-block .subtitle { font-size: 12px; font-weight: 500; color: #999;
                                text-transform: uppercase; letter-spacing: 5px; margin-top: 6px; }
.header .contact-right { text-align: right; font-size: 12px; color: #636e72; line-height: 2.2; }
.header .contact-right span { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.header .contact-right .label { font-weight: 700; color: #2d3436; font-size: 11px;
                                 width: 20px; height: 20px; display: inline-flex;
                                 align-items: center; justify-content: center;
                                 border: 1.5px solid #2d3436; }
.summary-section { padding: 0 40px; margin: 0 0 28px; }
.summary-section h2 { font-size: 12px; font-weight: 700; text-transform: uppercase;
                      letter-spacing: 5px; color: #2d3436; margin-bottom: 12px; }
.summary-section .summary-text { font-size: 13.5px; color: #636e72; line-height: 1.7;
                                  border-left: 3px solid #dfe6e9; padding-left: 16px; }
.body-two-col { display: grid; grid-template-columns: 1fr 300px; gap: 0; padding: 0 0 40px; }
.col-main { padding: 0 32px 0 40px; border-right: 1px solid #f0f0f0; }
.col-side { padding: 0 40px 0 28px; }
.section { margin-bottom: 28px; }
.section h2 { font-size: 11px; font-weight: 700; text-transform: uppercase;
              letter-spacing: 5px; color: #2d3436; padding-bottom: 8px;
              border-bottom: 2px solid #2d3436; margin-bottom: 16px; }
.exp-item { margin-bottom: 22px; }
.exp-item .title { font-weight: 700; font-size: 14.5px; text-transform: uppercase; }
.exp-item .company-period { font-size: 12.5px; color: #999; margin-bottom: 6px; }
.desc-list { list-style: none; padding: 0; margin-top: 6px; }
.desc-list li { font-size: 13px; color: #636e72; padding: 3px 0 3px 14px;
                position: relative; line-height: 1.5; }
.desc-list li::before { content: "▪"; position: absolute; left: 0; color: #bbb; font-size: 10px; }
.desc-text { font-size: 13px; color: #636e72; margin-top: 4px; line-height: 1.55; }
.col-side .section h2 { font-size: 10px; letter-spacing: 4px; border-bottom-width: 1.5px; }
.edu-item { margin-bottom: 16px; }
.edu-item .degree { font-weight: 700; font-size: 13px; }
.edu-item .institution { font-size: 12px; color: #999; }
.edu-item .year { font-size: 11.5px; color: #bbb; }
.skills-grid { display: flex; flex-direction: column; gap: 0; }
.skill-tag { font-size: 13px; padding: 5px 0; border-bottom: 1px solid #f5f5f5; color: #555; }
.skill-tag::before { content: "• "; color: #bbb; }
.skill-tag:last-child { border-bottom: none; }
.cert-list { list-style: none; padding: 0; }
.cert-list li { font-size: 12.5px; color: #636e72; padding: 4px 0; }
.cert-list li::before { content: "— "; color: #bbb; }
.lang-list { list-style: none; padding: 0; }
.lang-list li { font-size: 12.5px; color: #636e72; padding: 4px 0; }
.lang-list li::before { content: "• "; color: #bbb; }
@media print {
    body { background: #fff; padding: 0; }
    .container { box-shadow: none; margin: 0; }
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
"""

# ── FRESH ─────────────────────────────────────────────────────────────────
TEMPLATE_CSS["fresh"] = """
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', 'Segoe UI', sans-serif; color: #2d3436; margin: 0;
       padding: 0; background: #fff; line-height: 1.55; font-size: 14px; }
.container { max-width: 800px; margin: 0 auto; border: 1px solid #e0e0e0; }
.header { display: flex; align-items: flex-start; gap: 32px; padding: 36px 40px 28px;
          border-bottom: 3px solid #1a5276; }
.header .name-block { flex: 1; }
.header .name-block h1 { font-size: 32px; font-weight: 800; color: #1a5276;
                         text-transform: uppercase; letter-spacing: 1px; line-height: 1.1; }
.header .name-block .subtitle { font-size: 12px; color: #7f8c8d; margin-top: 4px; }
.header .contact-block { font-size: 12.5px; color: #555; line-height: 2.2; }
.header .contact-block span { display: flex; align-items: center; gap: 8px; }
.header .contact-block .icon { color: #1a5276; font-size: 14px; width: 18px; text-align: center; }
.section { margin: 0; padding: 20px 40px; }
.section h2 { font-size: 13px; font-weight: 700; text-transform: uppercase;
              letter-spacing: 3px; color: #1a5276; padding: 8px 16px;
              background: linear-gradient(90deg, #1a5276 0%, #2980b9 100%);
              color: #fff; display: inline-block; margin-bottom: 16px; position: relative; }
.section h2::after { content: ""; position: absolute; right: -12px; top: 0;
                     border-left: 12px solid #2980b9; border-top: 16px solid transparent;
                     border-bottom: 16px solid transparent; }
.summary { font-size: 13.5px; color: #555; line-height: 1.7; margin-bottom: 8px; }
.exp-item { display: grid; grid-template-columns: 130px 1fr; gap: 20px;
            margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid #ecf0f1; }
.exp-item:last-child { border-bottom: none; }
.exp-period { font-size: 12.5px; color: #7f8c8d; font-weight: 600; }
.exp-details .title { font-weight: 700; font-size: 14.5px; color: #2d3436; text-transform: uppercase; }
.exp-details .company { font-size: 13px; color: #7f8c8d; margin-bottom: 4px; }
.desc-list { list-style: none; padding: 0; margin-top: 6px; }
.desc-list li { font-size: 13px; color: #555; padding: 2px 0 2px 14px; position: relative;
                line-height: 1.55; }
.desc-list li::before { content: "•"; position: absolute; left: 0; color: #1a5276; }
.desc-text { font-size: 13px; color: #555; margin-top: 4px; line-height: 1.55; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; padding: 20px 40px 32px; }
.two-col .section { padding: 0; }
.edu-item { margin-bottom: 12px; }
.edu-item .degree { font-weight: 700; font-size: 13.5px; text-transform: uppercase; }
.edu-item .institution { color: #7f8c8d; font-size: 12.5px; }
.edu-item .year { color: #bdc3c7; font-size: 12px; }
.skills-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.skill-tag { font-size: 12.5px; padding: 4px 14px; border-radius: 3px;
             border: 1px solid #1a5276; color: #1a5276; }
.cert-list { list-style: none; padding: 0; }
.cert-list li { font-size: 13px; color: #555; padding: 3px 0; }
.cert-list li::before { content: "✓ "; color: #1a5276; font-weight: 700; }
.lang-list { list-style: none; padding: 0; }
.lang-list li { font-size: 13px; color: #555; padding: 3px 0; }
.lang-list li::before { content: "● "; color: #1a5276; font-size: 8px; }
@media print { body { padding: 0; } .container { border: none; } }
"""
