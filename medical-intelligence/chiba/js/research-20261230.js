/* Chiba 2026.12: sourced local dashboard extension; no credentials, tracking or private Atlas data. */
(function install(){
 "use strict";
 const boot=()=>{
 const D=window.CHIBA_RESEARCH_20261230;
 if(!D){console.warn("Chiba research data missing");return;}
 const $=s=>document.querySelector(s);
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const attr=e;
 const src=k=>{const x=D.sources[k];return x?`<a class="rev-source" href="${attr(x.url)}" target="_blank" rel="noopener noreferrer" title="${e(x.name)}">${e(x.name)} · ${e(x.date)} ↗</a>`:"<span>出典未確認</span>";};
 const map=(n,city)=>`<a class="rev-source" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(n+" "+city)}" target="_blank" rel="noopener noreferrer">Googleマップ ↗</a>`;
 const gsi=(lat,lon)=>`<a class="rev-source" href="https://maps.gsi.go.jp/#14/${lat}/${lon}/" target="_blank" rel="noopener noreferrer">地理院地図（圏域周辺）↗</a>`;
 const title=(n,t,d)=>`<div class="rev-head"><div><div class="eyebrow">${n}</div><h2>${t}</h2><p>${d}</p></div><span class="rev-tag">2026.12.30 更新</span></div>`;
 const frame=(id,n,t,d,inner)=>`<section class="section rev26" id="${id}"><div class="max">${title(n,t,d)}${inner}</div></section>`;
 const dotsvg=`<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:middle;color:#208a96"><path d="M12 2l8 4v6c0 5-3 8-8 10-5-2-8-5-8-10V6l8-4z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 12l3 3 5-6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
 const note=(t)=>`<p class="rev-caution">${t}</p>`;
 const yearSource=(k)=>src(k);
 const fmt=n=>Number(n).toLocaleString("ja-JP",{maximumFractionDigits:2});
 const linksFor=(r)=>`${src(r.source)}${r.web?`<a class="rev-source" href="${attr(r.web)}" target="_blank" rel="noopener noreferrer">施設Web ↗</a>`:""}`;
 const finance=frame("municipal-finance","07A / MUNICIPAL HOSPITAL FINANCE","自治体・県立病院の財政と設備投資","県立病院と市町村病院の予算主体を分けて分析。病院経営と設備調達は、診療報酬・設置主体の財政・補助金・借入金が重なる。",
 `<div class="rev-kpis"><div class="rev-card"><small class="caption">県立5病院・2025年度収益</small><div class="number">${fmt(D.gov.revenue)}億円</div>${src("govResult")}</div><div class="rev-card"><small class="caption">2025年度費用</small><div class="number">${fmt(D.gov.cost)}億円</div>${src("govResult")}</div><div class="rev-card"><small class="caption">当期純損失</small><div class="number negative">▲${fmt(D.gov.loss)}億円</div>${src("govResult")}</div><div class="rev-card"><small class="caption">累積欠損金</small><div class="number negative">${fmt(D.gov.lossCarry)}億円</div>${src("govResult")}</div></div>
 <div class="rev-highlight"><b>経営と投資の論点：</b>診療報酬本体がプラス改定でも、県立病院は一般会計繰入れ、企業債償還、原材料費・人件費増などの複数要因を抱える。「補助金があるから医療機器を買える」と短絡しない。${src("govResult")}</div>
 <div class="rev-process" aria-label="設備投資意思決定の概念図"><div class="rev-step"><small>STEP 1</small><b>地域の必要機能</b><p>救急・周産期・がん・回復期の役割分担</p></div><div class="rev-step"><small>STEP 2</small><b>財源・診療報酬</b><p>病院事業収益／自治体負担／基金・寄附</p></div><div class="rev-step"><small>STEP 3</small><b>投資・調達審査</b><p>予算措置・競争手続・保守と更新費用</p></div><div class="rev-step"><small>STEP 4</small><b>稼働・経営効果</b><p>検査需要・人員・安全・BCPの検証</p></div></div>
 <div class="rev-dual" style="margin-top:16px"><div class="rev-card"><h3>千葉市：幕張海浜病院の移転更新</h3><div class="number">349床</div><p>2026年10月1日開院。旧千葉市立海浜病院を移転したもので、旧・新病院を2施設として合算しない。医療機器の移設・刷新・維持管理を分けて評価する。</p>${src("chibaOpened")}${src("chibaNew")}</div><div class="rev-card"><h3>船橋市：医療センター再整備は未確定</h3><div class="number">時期未定</div><p>建設入札中止後に機能・規模・総事業費・財政負担を再検討。過去の開院計画や建設費を確定案件として表示しない。</p>${src("funabashi")}</div></div>
 <h3 style="margin:24px 0 10px">主要自治体・公立病院の状況（10例）</h3>
 <div class="rev-filterbar"><label for="rev-municipal-area">医療圏</label><select id="rev-municipal-area"><option value="">すべて</option></select><input id="rev-municipal-query" type="search" placeholder="自治体名・病院名を検索" aria-label="自治体病院検索"><span id="rev-municipal-count" class="rev-resultcount" aria-live="polite"></span></div>
 <div class="rev-tablewrap"><table><thead><tr><th scope="col">設置主体／医療圏</th><th scope="col">主な施設・状況</th><th scope="col">投資・医療の論点</th><th scope="col">公式情報・地図</th></tr></thead><tbody id="rev-municipal-rows"><tr><td colspan="4">データ読込中</td></tr></tbody></table></div>
 ${note("県公式の市町村公立病院経営強化プランには20主体が掲載される。本表は主要10例の選択掲載であり網羅件数ではない。資料が示す病床・施設名と現在運用中の機能が異なる場合は、各施設の最新公表が優先。")}${src("municipal")}`
 );
 const funding=frame("grant-and-donation","07B / RESTRICTED FINANCING","寄附金・基金・補助金を使途別に分解","「寄附」「自治体財政」「地域医療介護総合確保基金」「物価高対策の給付金」は財源、法的性格、対象費用が異なる。機器購入可能性を個別に検証する。",
 `<div class="rev-grid"><div class="rev-card"><strong>① 自治体から大学への寄附講座</strong><div class="number">4,340万円</div><span class="caption">2024年度、千葉県→千葉大学、地域医療教育学講座</span><p>教育・実習・地域病院指導医育成のための寄附。医療機器購入補助ではない。</p>${src("donationPref")}${src("prefPolicy")}</div><div class="rev-card"><strong>② 地域医療介護総合確保基金</strong><div class="number">対象限定</div><span class="caption">県計画・年度別の公表資料</span><p>医療機能分化・連携、人材確保など事業メニューと交付要件を照合する。</p>${src("fund")}</div><div class="rev-card"><strong>③ 寄附金による設備・研究支援</strong><div class="number">制度あり</div><span class="caption">千葉大基金、県立がんセンター、NHO、JCHO等</span><p>寄附額の総計は未確認。医療機器調達の随意契約を意味しない。</p>${src("uniFund")}${src("cancerDonate")}</div></div>
 <div class="rev-tablewrap"><table><thead><tr><th>制度区分・財源</th><th>公表された用途・目的</th><th>現状・注意点</th><th>公的資料</th></tr></thead><tbody>${D.grantTypes.map(g=>`<tr><th><small>${e(g.kind)}</small><br>${e(g.name)}</th><td>${e(g.use)}</td><td><span class="rev-issue">${e(g.status)}</span><br><span class="rev-mini">${e(g.caution)}</span></td><td>${src(g.source)}</td></tr>`).join("")}</tbody></table></div>
 <details><summary>寄附制度別：使途・金額・根拠を詳しく見る（6件）</summary><div><div class="rev-tablewrap"><table><thead><tr><th>寄附先</th><th>金額・期</th><th>使途</th><th>公式リンク</th></tr></thead><tbody>${D.donations.map(d=>`<tr><th>${e(d.name)}</th><td>${e(d.amount)}<br><small>${e(d.period)}</small></td><td>${e(d.use)}<br><small class="rev-mini">${e(d.note)}</small></td><td>${src(d.source)}</td></tr>`).join("")}</tbody></table></div></div></details>
 <div class="rev-highlight"><b>法務・コンプライアンス：</b>寄附採否は病院・大学の規程に従う。寄附と将来の販売・購買選定を交換条件にしない。法人寄附・物品寄附・研究費・国庫補助金・企業版ふるさと納税は相互に代替できない。制度名・受入審査・使途制限・税務処理・公募実績を個別確認する。</div>`
 );
 const group=frame("hospital-groups","07C / HOSPITAL GROUPS & PUBLIC OWNERS","病院グループ・施設の系列構造を可視化","系列本部・個別法人・病院ごとに設備意思決定が異なる。公式施設一覧で確認できた6グループ・25病院の代表例を掲載。全国グループ総施設数ではない。",
 `<div class="rev-dual"><div class="rev-card"><h3>公式掲載の県内主要病院例</h3><div class="rev-chart"><canvas id="rev-group-chart" role="img" aria-label="千葉県内のグループ別掲載主要病院数"></canvas></div><p class="rev-mini">各グループ公式施設一覧から選定した代表例のみ。病床数・全県シェアを示さない。</p></div><div class="rev-card"><h3>グループ経営と設備購入の関係</h3><div class="rev-process" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="rev-step"><small>本部</small><b>経営・方針</b><p>標準化・資金配分</p></div><div class="rev-step"><small>病院</small><b>臨床・運用</b><p>診療科・設備要件</p></div><div class="rev-step"><small>購買・施設</small><b>調達・保守</b><p>価格だけでなく総保有費用</p></div><div class="rev-step"><small>患者</small><b>医療機能</b><p>救急・画像・回復期</p></div></div><p class="rev-caution">※図は一般的な意思決定プロセスの概念図。各グループに共同購買制度があると断定するものではない。</p></div></div>
 <div class="rev-filterbar"><label for="rev-group-select">グループ</label><select id="rev-group-select"><option value="">すべて</option></select><label for="rev-group-area">医療圏</label><select id="rev-group-area"><option value="">すべて</option></select><input type="search" id="rev-group-query" placeholder="病院名・自治体・グループ名で検索" aria-label="グループ施設検索"><button id="rev-group-clear" type="button">条件を解除</button><span class="rev-resultcount" id="rev-group-count" aria-live="polite"></span></div>
 <div class="rev-tablewrap"><table><thead><tr><th>病院・施設</th><th>医療圏</th><th>所属グループ（公開表記）</th><th>確認先・地図</th></tr></thead><tbody id="rev-group-rows"><tr><td colspan="4">データ読込中</td></tr></tbody></table></div>
 <div class="rev-dual" style="margin-top:17px"><div class="rev-card"><h3>公開施設マスターとの照合</h3><p>既存の全国病院施設マスターは施設名・設置主体・病床等の暫定台帳。必ず公式情報で現況と照合し、旧施設名・移転・系列変更を追跡。</p>${src("oldAtlas")}</div><div class="rev-card"><h3>安全性と公開範囲</h3><p>パスワード保護された病院Atlasや社内名寄せ情報は転載しない。公式サイトに明示された系列だけを採用し、病院ごとの仕入先・購買権限を推定しない。</p></div></div>
 <div class="rev-dual" style="margin-top:14px"><div class="rev-card"><h3>グループ別の主要拠点を地図で確認</h3><div id="rev-groups-map" class="rev-map" role="region" aria-label="医療圏の概略位置に重ねたグループ施設例数"></div><p class="rev-caution">ピンは医療圏の概略中心を示し、個別病院の所在地・地番を示しません。地理院タイル © 国土地理院。</p></div><div class="rev-card"><h3>9医療圏における掲載施設数（独自集計）</h3><div class="rev-chart"><canvas id="rev-region-chart" role="img" aria-label="掲載グループ病院例の医療圏別件数"></canvas></div><p class="rev-mini">医療圏別の全病院分布ではなく、上記6グループ25施設の例示分布。</p></div></div>`
 );
 const publicNetwork=frame("public-hospital-networks","07C2 / PUBLIC AND NATIONAL HOSPITAL SYSTEMS","国・公的病院ネットワークと紹介受診重点医療機関","独立行政法人・国立研究開発法人・赤十字・社会福祉法人は、県立・市立・民間医療法人と財政や調達の仕組みが異なる。公式施設一覧を基に主な10施設を整理。全施設数ではない。",
 `<div class="rev-grid"><div class="rev-card"><strong>千葉県・紹介受診重点医療機関</strong><div class="number">45施設</div><p>2026年11月現在。重点外来機能の指定は、病院グループ系列や医療機器の調達権限とは別の指標。</p>${src("referral45")}</div><div class="rev-card"><strong>国立病院機構（千葉県）</strong><div class="number">4施設</div><p>千葉医療センター、千葉東、下総精神医療センター、下志津病院。機能が大きく異なる。</p>${src("nho")}</div><div class="rev-card"><strong>JCHO・国立がん・労災等</strong><div class="number">異なる法人</div><p>法人・事業主体別の競争手続きや研究目的、整備予算を区別する。</p>${src("jchoF")}${src("ncc")}</div></div>
 <div class="rev-tablewrap"><table><thead><tr><th>法人系列・設置主体</th><th>主な千葉県内施設</th><th>担う医療機能（公表概要）</th><th>公式情報と地図</th></tr></thead><tbody>${D.publicNetworks.map(x=>`<tr><th>${e(x.network)}</th><td><strong>${e(x.name)}</strong><br><span class="rev-mini">${e(x.city)}</span></td><td>${e(x.focus)}</td><td>${src(x.source)}${map(x.name,x.city)}</td></tr>`).join("")}</tbody></table></div>
 <div class="rev-highlight"><b>運営主体別の調達比較：</b>県病院局、自治体病院、国立病院機構、JCHO、赤十字、済生会、国立がん研究センター、大学、民間グループのそれぞれで予算・資本関係・施設基準・委託契約が異なる。事業主体を同一視した「県内共同購買」を推定しない。</div>
 `);
 const fee=frame("fee2026","07D / 2026 MEDICAL FEE REVISION","2026年度診療報酬改定と病院の設備投資余力","診療報酬改定率と実際の病院別収支は異なる。国の改定資料を用い、病院機能・DPC・外来・在宅・医療DXへの影響を分けて評価。",
 `<div class="rev-kpis"><div class="rev-card"><small class="caption">2026年度・診療報酬本体</small><div class="number">+2.41%</div></div><div class="rev-card"><small class="caption">2027年度・診療報酬本体</small><div class="number">+3.77%</div></div><div class="rev-card"><small class="caption">2026–27年度平均</small><div class="number">+3.09%</div></div><div class="rev-card"><small class="caption">施行基準</small><div class="number">2026年6月</div></div></div>
 <div class="rev-dual" style="margin-top:15px"><div class="rev-card"><h3>改定の内訳（2026–27年度2年平均・％）</h3><div class="rev-chart" style="height:300px"><canvas id="rev-fee-chart" role="img" aria-label="診療報酬本体3.09%の構成要素"></canvas></div>${note("＋3.09％は2年度平均。図の各構成値を2026年度単独の診療報酬増分と解釈しない。")}${src("fee")}</div><div class="rev-card"><h3>制度改定を投資の条件に読み替える</h3><div class="rev-timeline"><div class="rev-event"><strong>賃上げ・物価支援</strong><p>労務・材料・保守コスト増を相殺する資金需要。余剰利益への転換は別途検証が必要。</p></div><div class="rev-event"><strong>DPC/PDPS・急性期</strong><p>包括評価・病院機能・病棟要件を検証し、検査の収益性ではなく診療プロセスの価値を評価。</p></div><div class="rev-event"><strong>在宅・外来・救急</strong><p>病診連携、迅速診断、地域包括期、救急の効率化が重要。算定条件は各通知で確認。</p></div><div class="rev-event"><strong>医療機器・材料</strong><p>技術料と材料価格は別概念。装置更新費に対する直接の補助ではない。</p></div></div>${src("feeLegal")}</div></div>
 <div class="rev-highlight"><b>重要：</b>診療報酬の改定率は医療機関の売上成長率ではありません。診療科・病棟機能・入院患者数・算定実績・費用増・診療行為の施設基準により影響は異なります。2026年12月28日付のDPC関連通知等まで制度資料を継続確認。${src("feeRevision")}</div>`
 );
 const vendors=frame("distribution","08 / WHOLESALERS & DEALERS","千葉県の医療機器商社・販社・薬業卸","2026年に公開された会社概要と拠点情報で更新。歴史的シェア推計と最新の法人全社売上を混同しない。各社の医療機器流通・病院設備・専門医療・医薬品物流を区別する。",
 `<div class="rev-grid"><div class="rev-card"><strong>県内に本社</strong><div class="number">福山医科</div><p>整形・手術室設備・在宅ケア用品・医療機器製造販売</p>${src("vendorFuku")}</div><div class="rev-card"><strong>県内に本社</strong><div class="number">岩渕薬品</div><p>医薬品・医療機器・診断用試薬・地域流通</p>${src("vendorIw")}</div><div class="rev-card"><strong>首都圏広域流通</strong><div class="number">複数商社</div><p>千葉・柏・成田・鴨川等に拠点、専門性とサービスが競争軸</p>${src("vendorInno")}${src("vendorKuriO")}</div></div>
 <div class="rev-filterbar"><label for="rev-vendor-type">業態</label><select id="rev-vendor-type"><option value="">全て</option></select><input id="rev-vendor-query" type="search" placeholder="企業・拠点・特徴を検索" aria-label="商社企業検索"><span class="rev-resultcount" id="rev-vendor-count" aria-live="polite"></span></div>
 <div class="rev-tablewrap"><table><thead><tr><th>企業</th><th>本社・千葉県内拠点</th><th>取扱分野</th><th>公表全社売上</th><th>公式・地図</th></tr></thead><tbody id="rev-vendor-rows"><tr><td colspan="5">データ読込中</td></tr></tbody></table></div>
 <div class="rev-highlight"><b>数値解釈：</b>「全社売上高」「全社取扱高」「千葉県内販売額」「診断機器売上」は別指標です。金額の空欄は企業規模が小さいことを意味しません。各社の販社シェア・購買先・院内取引状況は公開一次資料に基づき確認できる範囲に限定。</div>
 <details><summary>過去の県内医療機器末端市場規模の推計（2015・2017・2023年）</summary><div class="rev-dual"><div><div class="rev-chart"><canvas id="rev-history-chart" role="img" aria-label="ユーザー提供資料の2015年2017年2023年千葉県医療機器末端市場の推計"></canvas></div></div><p class="rev-caution">提供された過去の業界分析資料では2015年964億円、2017年1,020億円、2023年1,232億円と推計。出典原文は一般公開URL未確認。医療機器市場の定義・集計方法、物価要因の差は未調整。2026年市場規模への外挿や現在の販売会社シェアとしては用いない。</p></div></details>`
 );
 const cross=frame("2027-outlook","09A / WHERE TO PLAY × HOW TO WIN","2027〜2030年の機会：資金と医療機能をつなぐ","市場規模だけでなく、病院の経営強化、自治体財源、医療圏の人材不足、グループ施設の機能を重ねた独自分析。",
 `<div class="rev-tablewrap"><table><thead><tr><th>対象・医療圏</th><th>Where to Play：検討する医療課題</th><th>How to Win：中立商社の提供価値</th><th>反証・リスク</th></tr></thead><tbody>
 <tr><th>千葉・東葛南北部</th><td>大規模急性期・外来・新病院への機器継続運用</td><td>病院間診断・医療情報連携、保守・更新ライフサイクル</td><td>建替え後の予算拘束、病院数の二重計上</td></tr>
 <tr><th>印旛</th><td>大学病院・高度救急・広域診療</td><td>基幹病院の高稼働運用、検査品質・安全、災害対応</td><td>法人ごとに設備仕様・調達方式が異なる</td></tr>
 <tr><th>山武長生夷隅・君津</th><td>医師不足と救急・在宅の継続</td><td>省人化・教育・小型検査機器・検査画像共有</td><td>人材不足地域に新設備を置くだけでは解決しない</td></tr>
 <tr><th>安房・香取海匝・市原</th><td>地域中核施設と民間・公立病院の役割分担</td><td>在宅・慢性期・透析・救急機能の標準化と設備保全</td><td>設備投資余力の制約と移動・災害コスト</td></tr>
 </tbody></table></div>
 <div class="rev-grid" style="margin-top:15px"><div class="rev-card"><strong>短期（0〜12か月）</strong><p>病院経営強化プラン・公的財源・設備更新公告を照合し、最新の運営主体と設置主体を整備。診療報酬改定に対する病院別の実績検証を優先する。</p></div><div class="rev-card"><strong>中期（1〜3年）</strong><p>多病院の医療情報連携・BCP・装置保守計画。県内の医師不足医療圏では在宅/外来の検査機能と地域教育を優先。</p></div><div class="rev-card"><strong>規律・監視指標</strong><p>病床稼働率、救急搬送、紹介率、費用対効果、医師確保、機器稼働時間、寄附・基金の法定用途を追跡。グループ所属だけで意思決定を決めつけない。</p></div></div>
 <div class="rev-highlight"><b>品質・公開方針：</b>公開情報由来の事実、添付資料の過去推計、独自分析を明示して分離。保護されたAtlasの認証情報、施設別の非公開機器データ、社内価格・販売実績は一般公開しない。</div>`
 );
 const dist=$("#distribution");
 if(!dist)return;
 const host=document.createElement("div");host.innerHTML=finance+funding+group+publicNetwork+fee;
 while(host.firstChild)dist.parentNode.insertBefore(host.firstChild,dist);
 dist.classList.add("rev26");dist.innerHTML=vendors.slice(vendors.indexOf('<div class="max">'),vendors.lastIndexOf("</section>"));
 const seg=document.createElement("div");seg.innerHTML=cross;
 while(seg.firstChild)dist.parentNode.insertBefore(seg.firstChild,dist.nextSibling);
 const areas=[...new Set(D.municipalities.concat(D.groups.flatMap(g=>g.facilities.map(f=>({area:f[2]})))).map(x=>x.area))].sort((a,b)=>["千葉","東葛南部","東葛北部","印旛","香取海匝","山武長生夷隅","安房","君津","市原"].indexOf(a)-["千葉","東葛南部","東葛北部","印旛","香取海匝","山武長生夷隅","安房","君津","市原"].indexOf(b));
 const areaOpt=areas.map(x=>`<option value="${attr(x)}">${e(x)}</option>`).join("");
 const ma=$("#rev-municipal-area"); if(ma)ma.insertAdjacentHTML("beforeend",areaOpt);
 const ga=$("#rev-group-area"); if(ga)ga.insertAdjacentHTML("beforeend",areaOpt);
 const gs=$("#rev-group-select");if(gs)gs.insertAdjacentHTML("beforeend",D.groups.map(g=>`<option value="${attr(g.name)}">${e(g.name)}</option>`).join(""));
 const vt=$("#rev-vendor-type");if(vt)vt.insertAdjacentHTML("beforeend",[...new Set(D.vendors.map(v=>v.category))].map(x=>`<option value="${attr(x)}">${e(x)}</option>`).join(""));
 const debounceDirect=(ids,fn)=>ids.forEach(id=>{const el=$("#"+id);if(el){el.addEventListener("input",fn);el.addEventListener("change",fn)}});
 function renderMunicipal(){
  const area=ma.value,q=$("#rev-municipal-query").value.trim().toLocaleLowerCase();
  const rows=D.municipalities.filter(x=>(!area||x.area===area)&&(!q||(x.city+x.facility+x.detail).toLocaleLowerCase().includes(q)));
  $("#rev-municipal-count").textContent=`${rows.length} / ${D.municipalities.length}件`;
  $("#rev-municipal-rows").innerHTML=rows.length?rows.map(r=>`<tr><th>${e(r.city)}<br><span class="rev-mini">${e(r.area)}</span></th><td><strong>${e(r.facility)}</strong><br><span class="rev-positive">${e(r.stage)}</span></td><td>${e(r.detail)}</td><td>${linksFor(r)}${map(r.facility,r.city)}</td></tr>`).join(""):`<tr><td colspan="4">一致する自治体・病院はありません。</td></tr>`;
 }
 const flats=D.groups.flatMap(g=>g.facilities.map(f=>({name:f[0],city:f[1],area:f[2],group:g.name,source:g.source})));
 function renderGroups(){
  const group=gs.value,area=ga.value,q=$("#rev-group-query").value.trim().toLocaleLowerCase();
  const rows=flats.filter(r=>(!group||r.group===group)&&(!area||r.area===area)&&(!q||(r.name+r.city+r.group).toLocaleLowerCase().includes(q)));
  $("#rev-group-count").textContent=`${rows.length} / ${flats.length}件（選定例）`;
  $("#rev-group-rows").innerHTML=rows.length?rows.map(r=>`<tr class="rev-hospital-row"><th>${e(r.name)}<small class="rev-mini" style="display:block">${e(r.city)}</small></th><td>${e(r.area)}</td><td>${e(r.group)}</td><td>${src(r.source)}${map(r.name,r.city)}</td></tr>`).join(""):`<tr><td colspan="4">該当する掲載病院はありません。</td></tr>`;
 }
 function renderVendors(){
  const q=$("#rev-vendor-query").value.trim().toLocaleLowerCase(),tp=vt.value;
  const rows=D.vendors.filter(x=>(!tp||x.category===tp)&&(!q||(x.name+x.category+x.scope+x.focus).toLocaleLowerCase().includes(q)));
  $("#rev-vendor-count").textContent=`${rows.length} / ${D.vendors.length}社`;
  $("#rev-vendor-rows").innerHTML=rows.length?rows.map(r=>`<tr><th><a href="${attr(D.sources[r.source].url)}" target="_blank" rel="noopener noreferrer">${e(r.name)} ↗</a><small class="rev-mini" style="display:block">${e(r.category)}</small></th><td>${e(r.hq)}<br><small class="rev-mini">${e(r.scope)}</small></td><td>${e(r.focus)}</td><td>${e(r.revenue)}<br><small class="rev-mini">${e(r.fy)}</small></td><td>${src(r.office)}${map(r.name,r.map)}</td></tr>`).join(""):`<tr><td colspan="5">該当企業はありません。</td></tr>`;
 }
 debounceDirect(["rev-municipal-area","rev-municipal-query"],renderMunicipal);
 debounceDirect(["rev-group-select","rev-group-area","rev-group-query"],renderGroups);
 debounceDirect(["rev-vendor-type","rev-vendor-query"],renderVendors);
 $("#rev-group-clear").addEventListener("click",()=>{gs.value="";ga.value="";$("#rev-group-query").value="";renderGroups()});
 renderMunicipal();renderGroups();renderVendors();
 function ch(id,cfg){const canvas=$("#"+id);if(!canvas)return;try{if(window.Chart)new Chart(canvas,cfg);else canvas.parentNode.insertAdjacentHTML("beforeend",'<p class="rev-mini">グラフの読み込みに失敗しました。表の数値をご参照ください。</p>')}catch(err){console.warn("Chiba chart",id,err)}}
 const bars=(labels,values,label,color)=>({type:"bar",data:{labels,datasets:[{label,data:values,backgroundColor:color,borderRadius:5,maxBarThickness:28}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:x=>`${x.raw} ${label}`}}},scales:{x:{beginAtZero:true,ticks:{precision:0}}}}});
 ch("rev-group-chart",bars(D.groups.map(g=>g.name.replace("グループ","")),D.groups.map(g=>g.facilities.length),"選定例病院","#188aa0"));
 const regionOrder=["千葉","東葛南部","東葛北部","印旛","香取海匝","山武長生夷隅","安房","君津","市原"];
 const regionCount=regionOrder.map(x=>flats.filter(f=>f.area===x).length);
 ch("rev-region-chart",bars(regionOrder,regionCount,"例","#3076a3"));
 const comps=D.remuneration.components;
 ch("rev-fee-chart",{type:"bar",data:{labels:comps.map(x=>x[0]),datasets:[{data:comps.map(x=>x[1]),backgroundColor:comps.map(x=>x[1]<0?"#cc745c":"#167e9d"),borderRadius:4,maxBarThickness:24}]},options:{indexAxis:"y",responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:x=>`${x.raw>0?"+":""}${x.raw}%（2年平均）`}}},scales:{x:{ticks:{callback:x=>x+"%"}}}}});
 const hist=D.history;
 ch("rev-history-chart",{type:"line",data:{labels:hist.map(x=>x.year),datasets:[{label:"過去推計・億円",data:hist.map(x=>x.amount),borderColor:"#167d98",backgroundColor:"#bde0e9",tension:.2,fill:true,pointRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{min:800,title:{display:true,text:"億円（過去資料の推計）"}}}}});
 const historical=$("#rev-history-chart");
 const historicalDetails=historical?.closest("details");
 if(historicalDetails)historicalDetails.addEventListener("toggle",()=>{
  if(historicalDetails.open && window.Chart && historical){const instance=Chart.getChart(historical);if(instance){instance.resize();instance.update("none");}}
 });
 const m=$("#rev-groups-map");
 if(m&&window.L&&window.CHIBA_DATA){
  try{
   const mapObj=L.map(m,{scrollWheelZoom:false}).setView([35.58,140.24],8);
   L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",{attribution:'地理院タイル © <a href="https://maps.gsi.go.jp/" target="_blank" rel="noopener noreferrer">国土地理院</a>',maxZoom:18}).addTo(mapObj);
   const regions=window.CHIBA_DATA.regions||[];
   regionOrder.forEach(area=>{
    const d=regions.find(x=>x.name===area),count=flats.filter(x=>x.area===area).length;
    if(!d||!Number.isFinite(+d.lat)||!Number.isFinite(+d.lon))return;
    L.circleMarker([+d.lat,+d.lon],{radius:Math.max(5,5+count*1.2),color:"#136a80",weight:2,fillColor:"#18a4ad",fillOpacity:.65}).addTo(mapObj).bindPopup(`<strong>${e(area)}</strong><br>掲載グループ病院例：${count}施設<br><small>医療圏の概略中心（個別病院所在地ではない）</small>`);
   });
   setTimeout(()=>mapObj.invalidateSize(),300);
  }catch(err){console.warn("Chiba approximate map",err);m.textContent="地図の表示を利用できません。上の病院名のGoogleマップリンクをご利用ください。";}
 }else if(m)m.textContent="地図読み込みが利用できません。施設ごとのGoogleマップリンクをご利用ください。";
 const footer=$(".footer span");if(footer)footer.textContent="最終更新日：2026年12月30日";
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
