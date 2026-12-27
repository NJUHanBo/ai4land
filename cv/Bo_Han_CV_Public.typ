#set document(
  title: "Bo Han — Curriculum Vitae",
  author: "Bo Han",
)

#set page(
  paper: "a4",
  margin: (top: 1.45cm, bottom: 1.45cm, left: 1.7cm, right: 1.7cm),
  footer: context [
    #set text(size: 8.2pt, fill: rgb("#6B7280"), font: "Helvetica Neue")
    #grid(
      columns: (1fr, 1fr),
      align(left)[Bo Han — Curriculum Vitae (Dec 2026) · ai4land.org],
      align(right)[Page #counter(page).display("1 / 1", both: true)],
    )
  ],
)

#set text(
  font: "Libertinus Serif",
  size: 10pt,
  fill: rgb("#1F2937"),
  lang: "en",
)

#set par(
  leading: 0.58em,
  justify: false,
)

#let navy = rgb("#1B365D")
#let slate = rgb("#4B5563")
#let accent = rgb("#2B5B84")

#let section(title) = {
  v(0.65em)
  block(breakable: false, sticky: true)[
    #text(font: "Helvetica Neue", size: 9.8pt, weight: "bold", fill: navy, tracking: 0.06em)[#upper(title)]
    #v(-0.55em)
    #line(length: 100%, stroke: 0.9pt + navy)
  ]
  v(0.26em)
}

#let entry(role, org, dates, detail: none) = {
  block(breakable: false)[
    #grid(
      columns: (1fr, auto),
      column-gutter: 8pt,
      [*#role*, #org],
      align(right)[#text(font: "Helvetica Neue", size: 8.8pt, fill: slate)[#dates]],
    )
    #if detail != none {
      v(0.1em)
      pad(left: 0.7em)[#text(size: 9.35pt, fill: rgb("#374151"))[#detail]]
    }
  ]
  v(0.26em)
}

#let pub(num, content) = {
  block(breakable: false)[
    #grid(
      columns: (1.6em, 1fr),
      column-gutter: 2pt,
      text(font: "Helvetica Neue", size: 8.8pt, fill: slate)[#num.],
      text(size: 9.45pt)[#content],
    )
  ]
  v(0.22em)
}

#let subhead(title) = {
  v(0.24em)
  block(breakable: false, sticky: true)[
    #text(font: "Helvetica Neue", size: 9.1pt, weight: "bold", fill: accent)[#title]
  ]
  v(0.18em)
}

// ==================== HEADER ====================
#grid(
  columns: (1fr, auto),
  align(bottom)[
    #text(font: "Helvetica Neue", size: 20pt, weight: "bold", fill: navy)[Bo Han, Ph.D.]
    #v(-0.25em)
    #text(size: 10pt, fill: slate)[Associate Research Fellow, School of Geography and Ocean Science, Nanjing University]
  ],
  align(right + bottom)[
    #set text(font: "Helvetica Neue", size: 8.2pt, fill: slate)
    #link("mailto:hanbonju@nju.edu.cn")[#text(fill: accent)[hanbonju\@nju.edu.cn]] #h(4pt)|#h(4pt) #link("mailto:bh613@cam.ac.uk")[#text(fill: accent)[bh613\@cam.ac.uk]] \
    ORCID: #link("https://orcid.org/0000-0002-9217-9401")[#text(fill: accent)[0000-0002-9217-9401]] \
    #link("https://ai4land.org")[#text(fill: accent)[ai4land.org]] #h(4pt)|#h(4pt) #link("https://scholar.google.com/citations?user=XVSEvZUAAAAJ")[#text(fill: accent)[Google Scholar]] #h(4pt)|#h(4pt) #link("https://github.com/NJUHanBo")[#text(fill: accent)[GitHub]]
  ],
)
#v(0.15em)
#line(length: 100%, stroke: 1.4pt + navy)

// ==================== RESEARCH PROFILE ====================
#section("Research Profile")
Interdisciplinary land-system and conservation researcher working at the intersection of agricultural land policy, spatial causal inference, global trade networks, and biodiversity conservation. Centered on the land-sparing versus land-sharing debate, my work evaluates how national agricultural and land-use interventions reshape local productivity and transmit ecological outcomes across space, integrating quasi-experimental econometrics, multi-regional trade modeling, satellite time series, and AI-assisted geospatial analysis.

// ==================== APPOINTMENTS & EDUCATION ====================
#section("Academic Appointments")

#entry(
  "Associate Research Fellow",
  "School of Geography and Ocean Science, Nanjing University, China",
  "2024 – Present",
)
#entry(
  "Visiting Scholar",
  "Conservation Science Group (Prof. Andrew Balmford), Department of Zoology, University of Cambridge, UK",
  "Apr 2025 – Mar 2026",
  detail: [Research on exported land sparing, causal yield effects of cropland consolidation, and global biodiversity consequences.],
)
#entry(
  "Visiting Ph.D. Researcher",
  "Ruhr University Bochum, Germany",
  "2022",
  detail: [Joint doctoral research on nature-based solutions for metropolitan agriculture.],
)

#section("Education")

#entry(
  "Ph.D. in Geography (Land Resource Management)",
  "Nanjing University, China",
  "2017 – Dec 2023",
  detail: [Dissertation: #emph[The Evolution of Cropland Productivity in China's Social-Ecological Systems] (Supervisor: Prof. Xiaobin Jin).],
)
#entry(
  "B.Eng. in Process Equipment and Control Engineering",
  "South China University of Technology, China",
  "2013 – 2017",
)

// ==================== PUBLICATIONS ====================
#section("Selected Publications")

#text(size: 8.8pt, fill: slate)[54+ indexed records on #link("https://orcid.org/0000-0002-9217-9401")[#text(fill: accent)[ORCID]] (25+ peer-reviewed English articles and 23 Chinese articles). (\* denotes corresponding author.)]

#subhead("First- and Corresponding-Authored Articles")

#pub(1, [*Han, B.*, Sun, R., Jin, X., Fan, Y., Zhou, Y., & Zhao, Q. (2026). Social-ecological drivers of cropland productivity dynamics for sustainable intensification. #emph[Earth's Future], 14(10), e2025EF007688. #link("https://doi.org/10.1029/2025EF007688")[#text(fill: accent)[DOI]]])

#pub(2, [Zhao, Q., Song, Y., Fang, W., *Han, B.\**, & Cao, L.\* (2026). The inverted carbon profile of leisure-catered commercial fish use: Supply-chain evidence from China. #emph[Fish and Fisheries] (Accepted; co-corresponding author).])

#pub(3, [Shamuxi, A., *Han, B.\**, Jin, X., Wusimanjiang, P., Abudukerimu, A., Chen, Q., Zhou, H., & Gong, M. (2025). Spatial pattern and driving mechanisms of dryland landscape ecological risk: Insights from an integrated geographic detector and machine learning model. #emph[Ecological Indicators], 172, 113305. #link("https://doi.org/10.1016/j.ecolind.2025.113305")[#text(fill: accent)[DOI]]])

#pub(4, [*Han, B.*, Jin, X., Sun, R., Li, H., Liang, X., & Zhou, Y. (2023). Understanding land-use sustainability with a systematical framework: An evaluation case of China. #emph[Land Use Policy], 132, 106767. #link("https://doi.org/10.1016/j.landusepol.2023.106767")[#text(fill: accent)[DOI]]])

#pub(5, [*Han, B.*, Jin, X., Fan, Y., Chen, H., Jin, J., Xu, W., Ren, J., & Zhou, Y. (2023). Trend and spatial pattern of stable cropland productivity in China based on satellite observations (2001–2020). #emph[Environmental Impact Assessment Review], 101, 107136. #link("https://doi.org/10.1016/j.eiar.2023.107136")[#text(fill: accent)[DOI]]])

#pub(6, [*Han, B.*, Jin, X., Jin, J., Xu, W., Ren, J., & Zhou, Y. (2023). Monitoring and classifying cropland productivity degradation to support implementing land degradation neutrality: The case of China. #emph[Environmental Impact Assessment Review], 99, 107000. #link("https://doi.org/10.1016/j.eiar.2022.107000")[#text(fill: accent)[DOI]]])

#pub(7, [*Han, B.*, Jin, X., Zhao, Q., & Chen, H. (2023). Spatiotemporal patterns and mechanisms of land-use conflicts affecting high-quality development in China. #emph[Applied Geography], 155, 102972. #link("https://doi.org/10.1016/j.apgeog.2023.102972")[#text(fill: accent)[DOI]]])

#pub(8, [*Han, B.*, Jin, X., Wang, J., Yin, Y., Liu, C., Sun, R., & Zhou, Y. (2022). Identifying inefficient urban land redevelopment potential for evidence-based decision making in China. #emph[Habitat International], 128, 102661. #link("https://doi.org/10.1016/j.habitatint.2022.102661")[#text(fill: accent)[DOI]]])

#pub(9, [*Han, B.*, Jin, X., Xiang, X., Sun, R., Zhang, X., Jin, Z., & Zhou, Y. (2021). An integrated evaluation framework for Land-Space ecological restoration planning strategy making in rapidly developing area. #emph[Ecological Indicators], 124, 107374. #link("https://doi.org/10.1016/j.ecolind.2021.107374")[#text(fill: accent)[DOI]]])

#pub(10, [*Han, B.*, Jin, X., Sun, R., Liang, X., Zhang, X., Jin, Z., & Shen, C. (2021). Theory analysis and policy design of Ecological Voucher facing land-space consolidation and restoration. #emph[Resources Science], 43(5), 859–871. (In Chinese with English abstract). #link("https://doi.org/10.18402/resci.2021.05.01")[#text(fill: accent)[DOI]]])

#subhead("Selected Recent Co-Authored Articles (2024–2026)")

#pub(11, [Shan, W., Jin, X., Zhang, H., Li, H., Wang, Y., *Han, B.*, & Zhou, Y. (2026). Knowledge structure, technical pathways, and spatial decision-making challenges in the digital-intelligent transformation of territorial spatial governance: An artificial intelligence perspective. #emph[ISPRS International Journal of Geo-Information], 15(9), 406. #link("https://doi.org/10.3390/ijgi15090406")[#text(fill: accent)[DOI]]])

#pub(12, [Shan, W., Jin, X., Li, H., *Han, B.*, Zhang, X., Zhu, J., Zhang, W., & Zhou, Y. (2026). Carbon effects of land consolidation: Knowledge evolution, analytical paradigms, and a future research agenda. #emph[Land], 15(8), 1517. #link("https://doi.org/10.3390/land15081517")[#text(fill: accent)[DOI]]])

#pub(13, [Li, S., Jin, X., *Han, B.*, Feng, Y., Wu, S., Qi, Z., et al. (2025). Optimal land sharing/sparing pattern to synergize grain yield and ecosystem services of cropland: A case study of Chengdu, China. #emph[Applied Geography], 181, 103696.])

#pub(14, [Sun, R., Jin, X., *Han, B.*, Liang, X., Zhang, X., Li, H., Zhou, Y., & Bryan, B. A. (2025). Stakeholder-driven spatial targeting for cultivated land consolidation: Managing trade-offs between urbanization, food security, and environment in China. #emph[Land Degradation & Development], 36, 6079–6097. #link("https://doi.org/10.1002/ldr.70056")[#text(fill: accent)[DOI]]])

#pub(15, [Li, H., Jin, X., Zhao, R., *Han, B.*, & Zhou, Y. (2024). Assessing uncertainties and discrepancies in agricultural greenhouse gas emissions estimation in China: A comprehensive review. #emph[Environmental Impact Assessment Review], 106, 107498. #link("https://doi.org/10.1016/j.eiar.2024.107498")[#text(fill: accent)[DOI]]])

#pub(16, [Li, H., Jin, X., Shan, W., *Han, B.*, et al. (2024). Optimizing agricultural management in China for soil greenhouse gas emissions and yield balance: A regional heterogeneity perspective. #emph[Journal of Cleaner Production], 452, 142255. #link("https://doi.org/10.1016/j.jclepro.2024.142255")[#text(fill: accent)[DOI]]])

// ==================== GRANTS, AWARDS & POLICY ====================
#section("Grants, Awards & Policy Contributions")

#entry(
  "National Natural Science Foundation of China (NSFC) — Young Scientists Fund",
  "Principal Investigator (Grant No. 42401329; ¥300,000)",
  "2025 – 2027",
  detail: [#emph[Mechanisms of Multifunctional Land Use Conflicts in the Yangtze River Delta, China.]],
)
#entry(
  "National Foundation for Australia-China Relations",
  "China-Side Lead Researcher",
  "2024",
  detail: [#emph["Pathways to Net Zero in Australian and Chinese Agriculture."]],
)
#entry(
  "Selected Honors & Awards",
  "National & Provincial Recognition",
  "2022 – 2025",
  detail: [Cambridge Visiting Fellowship, China Scholarship Council (2025); Second Prize, China Natural Resources Science and Technology Award (Rank 5/10, 2023); First Prize, Jiangsu Province Natural Resources Science and Technology Award (Rank 5/15, 2022).],
)
#entry(
  "Policy & Standards Contributions",
  "National and Provincial Territorial Governance",
  "2018 – 2021",
  detail: [Designed the #emph[Ecological Credits (Ecological Voucher)] policy framework adopted in national exploration; co-authored implementation guidelines for the #emph[Integrated Territorial Land Consolidation Evaluation System]\; principal author of #emph[Retrospective Review of 10 Years of National Land Consolidation (2008–2018)].],
)

// ==================== SERVICE, TALKS & OPEN SCIENCE ====================
#section("Academic Service, Talks & Open Science")

#list(
  tight: false,
  spacing: 0.25em,
  marker: text(fill: accent)[▪],
  [*Journal Peer Review (50+ reviews across 13+ international journals):* Including #emph[Global Change Biology], #emph[Geography and Sustainability], #emph[Ecological Indicators], #emph[Environmental Impact Assessment Review], #emph[Science of the Total Environment], #emph[Agricultural Systems], #emph[Journal of Cleaner Production], #emph[Applied Geography], #emph[Journal of Environmental Management], #emph[Journal of Rural Studies], #emph[Habitat International], and #emph[Cities].],
  [*Grant Review & Community:* External Reviewer, NSFC Young Scientists Fund (2026); Founder & Organizer, Interdisciplinary Academic Club, University of Cambridge (2025–2026, 4 events, 100+ participants); Session Organizer, China Geography Conference.],
  [*Conference Presentations:* EGU General Assembly 2025 (Vienna, #link("https://doi.org/10.5194/egusphere-egu25-2739")[#text(fill: accent)[EGU25-2739]]); Departmental Research Seminar, Nanjing University (Apr 2026).],
  [*Open Data & Code:* Published the 250 m China Stable Cropland Productivity Dataset (2001–2020) on #link("https://doi.org/10.6084/m9.figshare.30618923")[#text(fill: accent)[Figshare]]\; open-source workflows and research kits at #link("https://ai4land.org/tools")[#text(fill: accent)[ai4land.org/tools]] and #link("https://github.com/NJUHanBo")[#text(fill: accent)[GitHub]].],
  [*Teaching & Mentoring:* Teaching Assistant for #emph[Principles and Methods of Land Consolidation] (postgraduate core course, Nanjing University, 2024–present); mentor for undergraduate research cohorts and co-supervisor of graduate students.],
  [*Methodological Expertise:* Quasi-experimental causal inference (synthetic DID, staggered DID, causal forests, Bayesian networks); global trade and ecological footprint modeling (FABIO MRIO, SPAM, LIFE); satellite remote sensing (Google Earth Engine, Sentinel-2/MODIS); reproducible R, Python, SQL, and AI-assisted research workflows.],
)
