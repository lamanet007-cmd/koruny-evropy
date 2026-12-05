import { useEffect, useMemo, useRef, useState } from "react";
import {
  Crown, Swords, Coins, Shield, ScrollText, Landmark, Wheat, Users,
  ChevronRight, ChevronDown, CalendarDays, Sparkles, MapPinned, Handshake,
  Castle, ArrowUpRight, CircleHelp, Settings2, Bell, Search, Plus, Minus,
  BookOpen, Flag, TrendingUp, Scale, Sword, Hourglass, Compass, Star
} from "lucide-react";
import "./grand-strategy.css";
import { EUROPE_COUNTRIES, EUROPE_LAKES, EUROPE_RIVERS, EUROPE_VIEW, PROVINCE_COORDS } from "./data/europe-map";
import { HISTORICAL_CARTOGRAPHY } from "./data/historical-cartography";

type Nation = { id: string; name: string; ruler: string; color: string; gold: number; income: number; army: string; };
const nations: Nation[] = [
  { id: "bohemia", name: "České knížectví", ruler: "Vratislav II.", color: "#bd5548", gold: 1280, income: 46, army: "4 500" },
  { id: "empire", name: "Svatá říše římská", ruler: "Jindřich IV.", color: "#c5a15b", gold: 5200, income: 124, army: "18 000" },
  { id: "poland", name: "Polské knížectví", ruler: "Boleslav II. Štědrý", color: "#7c9a67", gold: 1840, income: 58, army: "6 200" },
  { id: "france", name: "Francouzské království", ruler: "Filip I.", color: "#6689b1", gold: 3250, income: 96, army: "12 000" },
  { id: "england", name: "Anglické království", ruler: "Vilém I. Dobyvatel", color: "#7197b0", gold: 2640, income: 77, army: "10 000" },
  { id: "denmark", name: "Dánské království", ruler: "Sven II. Estridsen", color: "#ad7956", gold: 1450, income: 42, army: "5 000" },
  { id: "hungary", name: "Uherské království", ruler: "Šalamoun", color: "#a68b51", gold: 1940, income: 62, army: "7 500" },
  { id: "byzantium", name: "Byzantská říše", ruler: "Konstantin X. Dukas", color: "#9b7cb4", gold: 6100, income: 152, army: "22 000" }
];

const eras = [
  { year: 1066, title: "Věk korun", subtitle: "Evropa po normanském dobytí Anglie", tag: "RANÝ STŘEDOVĚK", text: "Vilém I. upevňuje normanskou vládu v Anglii. Jindřich IV. vládne v říši, Boleslav II. v Polsku a Vratislav II. je českým knížetem — královský titul získá až roku 1085/1086.", event: "Bitva u Hastingsu", detail: "Normanské vítězství u Hastingsu 14. října 1066 otevřelo Vilémovi cestu k anglické koruně. Změnilo elity, držbu půdy i vazby Anglie na kontinent." },
  { year: 1214, title: "Souboj králů", subtitle: "Evropa Filipa Augusta a Jana Bezzemka", tag: "VRCHOLNÝ STŘEDOVĚK", text: "Francouzská monarchie sílí. Koalice Jana Bezzemka a císaře Oty IV. se střetává s Filipem II. Augustem v boji o převahu v západní Evropě.", event: "Bitva u Bouvines", detail: "Vítězství Filipa II. Augusta 27. července 1214 zásadně posílilo francouzskou korunu a oslabilo postavení anglického krále na kontinentu." },
  { year: 1419, title: "Čas husitů", subtitle: "Krize královské moci v českých zemích", tag: "POZDNÍ STŘEDOVĚK", text: "Po smrti Václava IV. se české země ocitají v hluboké krizi. Náboženské napětí přerůstá v revoluci, která otřese celou střední Evropou.", event: "První pražská defenestrace", detail: "Dne 30. července 1419 byli novoměstští konšelé svrženi z oken radnice. Událost se stala jedním ze spouštěčů husitských válek." },
  { year: 1618, title: "Věk střelného prachu", subtitle: "Evropa na prahu třicetileté války", tag: "RANÝ NOVOVĚK", text: "Konfesijní napětí, dynastické ambice a soupeření Habsburků s protestantskými stavy přivádějí Evropu na pokraj rozsáhlého konfliktu.", event: "Pražská defenestrace", detail: "Dne 23. května 1618 byli místodržící vyhozeni z oken Pražského hradu. České stavovské povstání se stalo počátkem třicetileté války." },
  { year: 1648, title: "Mír vestfálský", subtitle: "Nové uspořádání evropského řádu", tag: "VÁLKA A MÍR", text: "Po desetiletích válčení hledají evropské mocnosti cestu k novému uspořádání. Diplomaté vyjednávají o hranicích, suverenitě a náboženském soužití.", event: "Vestfálský mír", detail: "Mírové smlouvy z Münsteru a Osnabrücku v roce 1648 ukončily třicetiletou válku ve Svaté říši římské a proměnily evropskou diplomacii." }
];

// Strategic reach links for this prototype. They are playable corridors, not surveyed medieval borders.
const rawProvinces = [
  { id: "prague", name: "Praha", nation: "bohemia", income: 12, people: "85 tis.", neighbors: ["usti", "litomerice", "zatecko", "kourimsko", "boleslavsko", "plzen", "ceske-budejovice", "brno", "silesia", "saxony", "bavaria"], desc: "Srdce českého knížectví. Pražský hrad a Vyšehrad tvoří mocenské centrum země." },
  { id: "usti", name: "Ústí nad Labem", nation: "bohemia", income: 7, people: "8 tis.", neighbors: ["prague", "litomerice", "boleslavsko", "zatecko", "saxony"], desc: "Oblast dolního Labe, strategická obchodní brána z české kotliny do Saska. Význam městského centra se rozvíjel postupně." },
  { id: "litomerice", name: "Litoměřicko", nation: "bohemia", income: 6, people: "—", neighbors: ["usti", "boleslavsko", "kourimsko", "prague"], desc: "Úrodná oblast dolního Polabí a významná cesta podél Labe. Jde o historický region, nikoli moderní městskou provincii." },
  { id: "zatecko", name: "Žatecko", nation: "bohemia", income: 6, people: "—", neighbors: ["usti", "cheb", "plzen", "prague", "kladensko"], desc: "Západo-severozápadní oblast Čech s úrodnou krajinou a cestami k Poohří." },
  { id: "kourimsko", name: "Kouřimsko", nation: "bohemia", income: 7, people: "—", neighbors: ["prague", "litomerice", "boleslavsko", "hradecko"], desc: "Historická oblast středních Čech, jedno z důležitých raně středověkých správních center." },
  { id: "boleslavsko", name: "Boleslavsko", nation: "bohemia", income: 7, people: "—", neighbors: ["usti", "litomerice", "kourimsko", "hradecko", "prague", "chrudimsko"], desc: "Oblast severovýchodně od Prahy s vazbami na Polabí a severní obchodní cesty." },
  { id: "hradecko", name: "Hradecko", nation: "bohemia", income: 7, people: "—", neighbors: ["boleslavsko", "kourimsko", "opavsko", "silesia", "chrudimsko", "kladsk"], desc: "Východočeská oblast na cestách k Orlici, Kladsko a Slezsku." },
  { id: "opavsko", name: "Opavsko", nation: "bohemia", income: 6, people: "—", neighbors: ["hradecko", "olomouc", "ostravsko", "silesia"], desc: "Severovýchodní pohraniční oblast Moravy a Slezska, důležitá pro spojení s hornoslezským prostorem." },
  { id: "ostravsko", name: "Ostravsko", nation: "bohemia", income: 7, people: "—", neighbors: ["opavsko", "olomouc", "moravia", "silesia", "prerovsko"], desc: "Historická oblast horní Odry na pomezí Moravy a Slezska. Ostrava byla v raném středověku malou osadou; její pozdější průmyslový význam do roku 1066 nepatří." },
  { id: "kladensko", name: "Kladensko", nation: "bohemia", income: 6, people: "—", neighbors: ["prague", "zatecko", "plzen", "cheb"], desc: "Historický prostor západně od Prahy; herní region vymezený pro strategickou mapu." },
  { id: "domazlicko", name: "Domažlicko", nation: "bohemia", income: 5, people: "—", neighbors: ["cheb", "plzen", "ceske-budejovice", "bavaria"], desc: "Pohraniční krajina Chodska a cest do Bavorska; hranice herního regionu je schematická." },
  { id: "chrudimsko", name: "Chrudimsko", nation: "bohemia", income: 6, people: "—", neighbors: ["hradecko", "kourimsko", "boleslavsko", "jihlava"], desc: "Východní Čechy na cestách mezi Polabím a Českomoravskou vrchovinou." },
  { id: "jihlava", name: "Jihlavsko", nation: "bohemia", income: 6, people: "—", neighbors: ["chrudimsko", "ceske-budejovice", "brno", "znojemsko"], desc: "Českomoravská vrchovina a významná pozdější hornická oblast; herní region." },
  { id: "znojemsko", name: "Znojemsko", nation: "bohemia", income: 6, people: "—", neighbors: ["jihlava", "brno", "moravia", "pest"], desc: "Jihozápadní Morava na cestách k Dyji a dolnímu toku Dunaje." },
  { id: "prerovsko", name: "Přerovsko", nation: "bohemia", income: 6, people: "—", neighbors: ["olomouc", "ostravsko", "opavsko", "brno", "moravia"], desc: "Střední Morava a průchod mezi Hornomoravským úvalem a oblastí horní Odry." },
  { id: "kladsk", name: "Kladsko", nation: "bohemia", income: 5, people: "—", neighbors: ["hradecko", "silesia", "opavsko", "olomouc"], desc: "Historické pohraniční území mezi Čechami a Slezskem; jeho politická příslušnost se v dějinách měnila." },
  { id: "cheb", name: "Cheb", nation: "bohemia", income: 6, people: "5 tis.", neighbors: ["usti", "zatecko", "plzen", "bavaria", "kladensko", "domazlicko"], desc: "Západní pohraniční oblast na cestách mezi Čechami, Frankami a Bavorskem." },
  { id: "plzen", name: "Plzeň", nation: "bohemia", income: 7, people: "6 tis.", neighbors: ["prague", "cheb", "zatecko", "ceske-budejovice", "bavaria", "domazlicko", "kladensko"], desc: "Západočeská oblast na cestách k Norimberku; dnešní městské centrum vzniklo později." },
  { id: "ceske-budejovice", name: "České Budějovice", nation: "bohemia", income: 6, people: "4 tis.", neighbors: ["prague", "plzen", "bavaria", "moravia", "domazlicko", "jihlava"], desc: "Jihočeské centrum na obchodních cestách podél Vltavy a směrem k Dunaji." },
  { id: "brno", name: "Brno", nation: "bohemia", income: 8, people: "10 tis.", neighbors: ["prague", "moravia", "olomouc", "pest", "chrudimsko", "jihlava", "znojemsko", "prerovsko"], desc: "Významné moravské centrum a křižovatka cest mezi Čechami, Polskem a Uhrami." },
  { id: "olomouc", name: "Olomouc", nation: "bohemia", income: 7, people: "7 tis.", neighbors: ["brno", "moravia", "opavsko", "ostravsko", "silesia", "prerovsko", "kladsk"], desc: "Moravské církevní a správní centrum na severní obchodní cestě do Slezska a Polska." },
  { id: "moravia", name: "Morava", nation: "bohemia", income: 9, people: "65 tis.", neighbors: ["prague", "ceske-budejovice", "brno", "olomouc", "silesia", "pest"], desc: "Úrodná země na východě, důležitá pro obchodní cesty do Uher." },
  { id: "silesia", name: "Slezsko", nation: "poland", income: 7, people: "55 tis.", neighbors: ["prague", "hradecko", "opavsko", "ostravsko", "moravia", "saxony", "greater-poland"], desc: "Pohraniční oblast mezi českým a polským mocenským prostorem." },
  { id: "saxony", name: "Sasko", nation: "empire", income: 11, people: "90 tis.", neighbors: ["prague", "usti", "silesia", "bavaria", "greater-poland", "jutland"], desc: "Významná oblast Svaté říše římské severně od Čech." },
  { id: "bavaria", name: "Bavorsko", nation: "empire", income: 14, people: "110 tis.", neighbors: ["prague", "cheb", "plzen", "ceske-budejovice", "saxony", "paris", "pest"], desc: "Bohatá vévodská země s důležitými obchodními stezkami." },
  { id: "greater-poland", name: "Velkopolsko", nation: "poland", income: 10, people: "75 tis.", neighbors: ["silesia", "saxony"], desc: "Jedno z historických jader polského státu." },
  { id: "paris", name: "Paříž", nation: "france", income: 18, people: "130 tis.", neighbors: ["normandy", "bavaria"], desc: "Královské centrum Francie a důležitý uzel obchodu." },
  { id: "normandy", name: "Normandie", nation: "france", income: 12, people: "80 tis.", neighbors: ["paris", "london"], desc: "Strategické vévodství na pobřeží Lamanšského průlivu." },
  { id: "london", name: "Londýn", nation: "england", income: 16, people: "95 tis.", neighbors: ["normandy"], desc: "Hlavní město anglického království a důležitý přístav." },
  { id: "jutland", name: "Jutsko", nation: "denmark", income: 8, people: "60 tis.", neighbors: ["saxony"], desc: "Dánské jádro kontrolující přístup do Baltského moře." },
  { id: "pest", name: "Pešť", nation: "hungary", income: 10, people: "70 tis.", neighbors: ["moravia", "bavaria", "constantinople"], desc: "Významné centrum uherského království na Dunaji." },
  { id: "constantinople", name: "Konstantinopol", nation: "byzantium", income: 24, people: "250 tis.", neighbors: ["pest"], desc: "Císařské město na rozhraní Evropy a Asie, centrum východního Středomoří." }
];
// Make playable corridors bidirectional even when only one side declared the historical route.
const provinces = rawProvinces.map(p => ({ ...p, neighbors: rawProvinces.filter(other => other.id !== p.id && (p.neighbors.includes(other.id) || other.neighbors.includes(p.id))).map(other => other.id) }));

// Directional keyboard navigation follows the playable province graph.
const getDirectionalNeighbor = (provinceId: string, key: string) => {
  const current = provinces.find(p => p.id === provinceId);
  const origin = PROVINCE_COORDS[provinceId as keyof typeof PROVINCE_COORDS];
  if (!current || !origin) return null;
  const direction = key === "ArrowLeft" ? [-1, 0] : key === "ArrowRight" ? [1, 0] : key === "ArrowUp" ? [0, -1] : [0, 1];
  return current.neighbors
    .map(id => {
      const point = PROVINCE_COORDS[id as keyof typeof PROVINCE_COORDS];
      if (!point) return null;
      const dx = point[0] - origin[0], dy = point[1] - origin[1];
      const distance = Math.hypot(dx, dy) || 1;
      const alignment = (dx * direction[0] + dy * direction[1]) / distance;
      return alignment > 0.18 ? { id, score: distance / alignment } : null;
    })
    .filter((item): item is { id: string; score: number } => item !== null)
    .sort((a, b) => a.score - b.score)[0]?.id ?? null;
};

type Tab = "overview" | "map" | "diplomacy" | "economy" | "chronicle";
type TaxPolicy = "light" | "normal" | "heavy";
type MapLayer = "political" | "terrain" | "trade" | "religion" | "military" | "historical1400";
type HistoricalFeature = { geometry: { type: "Polygon" | "MultiPolygon"; coordinates: number[][][] | number[][][][] }; properties: { land?: string } };
const historicalFeaturePath = (feature: HistoricalFeature) => {
  const polygons = feature.geometry.type === "Polygon"
    ? [feature.geometry.coordinates as number[][][]]
    : feature.geometry.coordinates as number[][][][];
  return polygons.flatMap(polygon => polygon.map(ring => ring.map(([lon, lat], index) => {
    const x = ((lon + 13) / 49) * EUROPE_VIEW.width;
    const y = ((72 - lat) / 38) * EUROPE_VIEW.height;
    return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z")).join(" ");
};
const historicalLandColor = (land: string) => {
  if (land === "Bohemia") return "#b45c4e";
  if (land === "Moravia") return "#c49b51";
  if (land.includes("Lusatia")) return "#879b70";
  return "#71899a";
};
type MapPoint = { id: string; name: string; x: number; y: number; nation: string };
const buildProvinceCells = (points: MapPoint[]) => points.map(point => {
  let polygon = [{x:0,y:0},{x:EUROPE_VIEW.width,y:0},{x:EUROPE_VIEW.width,y:EUROPE_VIEW.height},{x:0,y:EUROPE_VIEW.height}];
  for (const other of points) {
    if (other.id === point.id) continue;
    const a = 2 * (other.x - point.x), b = 2 * (other.y - point.y);
    const c = other.x * other.x + other.y * other.y - point.x * point.x - point.y * point.y;
    const next: {x:number;y:number}[] = [];
    for (let i=0;i<polygon.length;i++) {
      const current=polygon[i], previous=polygon[(i+polygon.length-1)%polygon.length];
      const fc=c-a*current.x-b*current.y, fp=c-a*previous.x-b*previous.y;
      const insideCurrent=fc>=0, insidePrevious=fp>=0;
      if (insideCurrent !== insidePrevious) {
        const t=fp/(fp-fc);
        next.push({x:previous.x+(current.x-previous.x)*t,y:previous.y+(current.y-previous.y)*t});
      }
      if (insideCurrent) next.push(current);
    }
    polygon=next;
    if (!polygon.length) break;
  }
  return {...point, polygon};
});
const provinceReligion = (id: string, era: number) => {
  if (id === "constantinople") return "orthodox";
  if (era >= 2 && ["prague","usti","litomerice","zatecko","kourimsko","boleslavsko","hradecko","kladensko","chrudimsko","jihlava","znojemsko","prerovsko","domazlicko","kladsk"].includes(id)) return "reform";
  if (era >= 3 && ["saxony","greater-poland","jutland"].includes(id)) return "protestant";
  if (era === 4 && ["paris","normandy"].includes(id)) return "mixed";
  return "catholic";
};

export default function GrandStrategy() {
  const [eraIndex, setEraIndex] = useState(0);
  const [year, setYear] = useState(1066);
  const [tab, setTab] = useState<Tab>("overview");
  const [nationId, setNationId] = useState("bohemia");
  const [provinceId, setProvinceId] = useState("prague");
  const [fieldArmyProvince, setFieldArmyProvince] = useState("prague");
  const [ownedProvinces, setOwnedProvinces] = useState(provinces);
  const [gameLoaded, setGameLoaded] = useState(false);
  const [gold, setGold] = useState(1280);
  const [army, setArmy] = useState(4500);
  const [unitCounts, setUnitCounts] = useState({ infantry: 3000, archers: 1000, cavalry: 500 });
  const [realmResources, setRealmResources] = useState<Record<string, { gold: number; army: number; units?: { infantry: number; archers: number; cavalry: number } }>>({});
  const [relations, setRelations] = useState<Record<string, number>>({ empire: 24, poland: 12, france: 8, england: 5, denmark: 16, hungary: 21, byzantium: 0 });
  const [log, setLog] = useState<string[]>(["Rok 1066: Vratislav II. upevňuje postavení českého knížete.", "Knížecí rada se sešla v Praze."]);
  const [notice, setNotice] = useState("Rada čeká na vaše rozhodnutí.");
  const [buildings, setBuildings] = useState(1);
  const [fortifications, setFortifications] = useState<Record<string, number>>({});
  const [warWeariness, setWarWeariness] = useState(0);
  const [unrest, setUnrest] = useState(12);
  const [provinceLoyalty, setProvinceLoyalty] = useState<Record<string, number>>({ prague: 85, moravia: 76, silesia: 58, saxony: 72, bavaria: 78, "greater-poland": 66, paris: 82, normandy: 70, london: 84, jutland: 74, pest: 68, constantinople: 88 });
  const [taxPolicy, setTaxPolicy] = useState<TaxPolicy>("normal");
  const [showEraPicker, setShowEraPicker] = useState(false);
  const [mapLayer, setMapLayer] = useState<MapLayer>("political");
  const [historical1400, setHistorical1400] = useState<HistoricalFeature[]>([]);
  const [historical1400Status, setHistorical1400Status] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    let active = true;
    fetch("/data/historical/bohemian-crown-1400-web.geojson")
      .then(response => { if (!response.ok) throw new Error("Historical map layer unavailable"); return response.json(); })
      .then(data => { if (active) { setHistorical1400(data.features ?? []); setHistorical1400Status("ready"); } })
      .catch(() => { if (active) setHistorical1400Status("error"); });
    return () => { active = false; };
  }, []);
  const [mapZoom, setMapZoom] = useState(1);
  const [mapPan, setMapPan] = useState({ x: 0, y: 0 });
  const [mapFocus, setMapFocus] = useState(false);
  const [mapSearch, setMapSearch] = useState("");
  const [mapShowLabels, setMapShowLabels] = useState(true);
  const mapDragStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const mapDragged = useRef(false);
  const touchStart = useRef<{ x: number; y: number; distance: number; zoom: number; panX: number; panY: number } | null>(null);
  const mapSvgRef = useRef<SVGSVGElement | null>(null);
  const selectedNation = nations.find(n => n.id === nationId) ?? nations[0];
  const selectedProvince = ownedProvinces.find(p => p.id === provinceId) ?? ownedProvinces[0];
  const selectedOwner = nations.find(n => n.id === selectedProvince.nation) ?? nations[0];
  const currentEra = eras[eraIndex];
  const ownProvinces = ownedProvinces.filter(p => p.nation === nationId);
  const grossIncome = ownProvinces.reduce((sum, p) => sum + p.income, 0) + buildings * 3;
  const taxedIncome = Math.round(grossIncome * (taxPolicy === "light" ? 0.85 : taxPolicy === "heavy" ? 1.2 : 1));
  const annualIncome = Math.max(0, taxedIncome - Math.floor(warWeariness / 25) * 2 - Math.floor(unrest / 20) * 2);
  const annualUpkeep = 9 + Math.ceil(army / 500);
  const treasury = gold;

  const centerMapOn = (id: string, zoom = 1.85) => {
    const point = PROVINCE_COORDS[id as keyof typeof PROVINCE_COORDS];
    const svg = mapSvgRef.current;
    if (!point || !svg) return;
    const scale = Math.min(svg.clientWidth / EUROPE_VIEW.width || 1, svg.clientHeight / EUROPE_VIEW.height || svg.clientWidth / EUROPE_VIEW.width || 1);
    setMapZoom(zoom);
    setMapPan({ x: (EUROPE_VIEW.width / 2 - point[0]) * scale * zoom, y: (EUROPE_VIEW.height / 2 - point[1]) * scale * zoom });
  };

  useEffect(() => { setMapFocus(false); }, [tab]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("koruny-evropy-grand-save-v1");
      if (raw) {
        const save = JSON.parse(raw);
        if (typeof save.year === "number") setYear(save.year);
        if (typeof save.eraIndex === "number" && eras[save.eraIndex]) setEraIndex(save.eraIndex);
        if (typeof save.nationId === "string" && nations.some(n => n.id === save.nationId)) setNationId(save.nationId);
        if (typeof save.fieldArmyProvince === "string" && provinces.some(p => p.id === save.fieldArmyProvince)) setFieldArmyProvince(save.fieldArmyProvince);
        if (typeof save.gold === "number") setGold(save.gold);
        if (typeof save.army === "number") setArmy(save.army);
        if (save.unitCounts && typeof save.unitCounts === "object") setUnitCounts({ infantry: Number(save.unitCounts.infantry) || 0, archers: Number(save.unitCounts.archers) || 0, cavalry: Number(save.unitCounts.cavalry) || 0 });
        if (save.realmResources && typeof save.realmResources === "object") setRealmResources(save.realmResources);
        if (typeof save.buildings === "number") setBuildings(save.buildings);
        if (save.fortifications && typeof save.fortifications === "object") setFortifications(save.fortifications);
        if (typeof save.warWeariness === "number") setWarWeariness(Math.max(0, Math.min(100, save.warWeariness)));
        if (typeof save.unrest === "number") setUnrest(Math.max(0, Math.min(100, save.unrest)));
        if (save.provinceLoyalty && typeof save.provinceLoyalty === "object") setProvinceLoyalty(save.provinceLoyalty);
        if (save.taxPolicy === "light" || save.taxPolicy === "normal" || save.taxPolicy === "heavy") setTaxPolicy(save.taxPolicy);
        if (save.relations && typeof save.relations === "object") setRelations(save.relations);
        if (Array.isArray(save.ownedProvinces) && save.ownedProvinces.length > 0 && save.ownedProvinces.every((p: any) => p && typeof p.id === "string" && typeof p.nation === "string" && typeof p.income === "number")) setOwnedProvinces([...save.ownedProvinces, ...provinces.filter(base => !save.ownedProvinces.some((saved: any) => saved.id === base.id))]);
        if (Array.isArray(save.log)) setLog(save.log);
      }
    } catch { localStorage.removeItem("koruny-evropy-grand-save-v1"); }
    setGameLoaded(true);
  }, []);

  useEffect(() => {
    if (!gameLoaded) return;
    try { localStorage.setItem("koruny-evropy-grand-save-v1", JSON.stringify({ year, eraIndex, nationId, gold, army, unitCounts, realmResources, buildings, fortifications, warWeariness, unrest, provinceLoyalty, taxPolicy, relations, ownedProvinces, fieldArmyProvince, log })); } catch { setNotice("Uložení není dostupné — pokračujete pouze v této relaci."); }
  }, [gameLoaded, year, eraIndex, nationId, gold, army, unitCounts, realmResources, buildings, fortifications, warWeariness, unrest, provinceLoyalty, taxPolicy, relations, ownedProvinces, fieldArmyProvince, log]);

  useEffect(() => {
    if (!gameLoaded) return;
    setRealmResources(resources => ({ ...resources, [nationId]: { gold, army, units: unitCounts } }));
  }, [gameLoaded, nationId, gold, army, unitCounts]);

  const selectEra = (index: number) => {
    const era = eras[index];
    setEraIndex(index); setYear(era.year); setShowEraPicker(false);
    setOwnedProvinces(provinces); setNationId("bohemia"); setProvinceId("prague"); setFieldArmyProvince("prague"); setGold(1280); setArmy(4500); setUnitCounts({ infantry: 3000, archers: 1000, cavalry: 500 }); setBuildings(1); setFortifications({});
    setRelations({ empire: 24, poland: 12, france: 8, england: 5, denmark: 16, hungary: 21, byzantium: 0 });
    setWarWeariness(0); setUnrest(12); setTaxPolicy("normal"); setProvinceLoyalty({ prague: 85, moravia: 76, silesia: 58, saxony: 72, bavaria: 78, "greater-poland": 66, paris: 82, normandy: 70, london: 84, jutland: 74, pest: 68, constantinople: 88 });
    setLog([String(era.year) + ": " + era.event + ".", "Nová kapitola evropských dějin začíná."]);
    setNotice("Zahájili jste novou historickou kampaň.");
  };
  const endTurn = () => {
    const next = year + 1;
    const net = annualIncome - annualUpkeep;
    setYear(next);
    setGold(g => Math.max(0, g + net));
    setWarWeariness(value => Math.max(0, value - 4));
    setUnrest(value => Math.max(0, Math.min(100, value + (net < 0 ? 8 : taxPolicy === "heavy" ? 5 : taxPolicy === "light" ? -4 : warWeariness >= 60 ? 3 : -3))));
    setProvinceLoyalty(values => Object.fromEntries(Object.entries(values).map(([id, value]) => [id, Math.max(5, Math.min(100, value + (net < 0 || taxPolicy === "heavy" ? -2 : taxPolicy === "light" || unrest < 35 ? 1 : -1)))])));
    const court = nations.filter(n => n.id !== nationId)[(next + eraIndex) % (nations.length - 1)];
    const yearlyEvent = next % 5 === 0
      ? ` Dvůr mocnosti ${court.name} pořádá zemský sněm a upevňuje svou správu.`
      : " Evropské dvory vybírají dávky, udržují družiny a vyjednávají se sousedy.";
    setRelations(r => Object.fromEntries(Object.entries(r).map(([id, value]) => [id, Math.max(-100, Math.min(100, value + (next % 4 === 0 ? 1 : 0)))])));
    setLog(items => [`Rok ${next}: příjmy +${annualIncome} zl., náklady −${annualUpkeep} zl., čistý výnos ${net} zl.${yearlyEvent}`, ...items].slice(0, 12));
    setNotice(`Rok ${next} — čistý roční výnos ${net} zl. Nepokoje: ${Math.max(0, Math.min(100, unrest + (net < 0 ? 8 : warWeariness >= 60 ? 3 : -3)))}/100.`);
    const nextUnrest = Math.max(0, Math.min(100, unrest + (net < 0 ? 8 : warWeariness >= 60 ? 3 : -3)));
    if (nextUnrest >= 80) {
      const rebelProvince = ownedProvinces.filter(p => p.nation === nationId && p.id !== "prague" && p.neighbors.some(id => ownedProvinces.some(other => other.id === id && other.nation !== nationId))).sort((a, b) => (provinceLoyalty[a.id] ?? 60) - (provinceLoyalty[b.id] ?? 60))[0];
      if (rebelProvince) {
        const rivalId = rebelProvince.neighbors.map(id => ownedProvinces.find(other => other.id === id && other.nation !== nationId)?.nation).find(Boolean);
        if (rivalId) {
          setOwnedProvinces(items => items.map(p => p.id === rebelProvince.id ? { ...p, nation: rivalId } : p));
          setUnrest(38);
          setProvinceLoyalty(values => ({ ...values, [rebelProvince.id]: 20 }));
          setLog(items => [`Rok ${next}: povstání! Provincie ${rebelProvince.name} se odtrhla od panství a přešla pod vliv sousední mocnosti.`, ...items].slice(0, 12));
          setNotice(`Povstání v provincii ${rebelProvince.name}! Ztráta území snížila nepokoje, ale oslabila vaše panství.`);
        }
      }
    }
  };
  const calmUnrest = () => {
    if (gold < 80) { setNotice("Na mimořádné dávky a smírčí jednání nemáte dostatek zlata."); return; }
    if (unrest < 5) { setNotice("V zemi je klid, mimořádná opatření nejsou potřebná."); return; }
    setGold(value => value - 80);
    setUnrest(value => Math.max(0, value - 18));
    setNotice("Mimořádné dávky a smírčí jednání zmírnily napětí v zemi.");
    setLog(items => ["Vnitřní správa: rada uvolnila 80 zlatých na zmírnění nepokojů.", ...items].slice(0, 12));
  };

  const improveProvinceLoyalty = () => {
    if (selectedProvince.nation !== nationId) { setNotice("Loajalitu lze posilovat pouze ve vlastních provinciích."); return; }
    if (gold < 60) { setNotice("Na dary a jednání s místními elitami nemáte dostatek zlata."); return; }
    const current = provinceLoyalty[selectedProvince.id] ?? 60;
    if (current >= 100) { setNotice("Loajalita této provincie je již nejvyšší."); return; }
    setGold(value => value - 60);
    setProvinceLoyalty(values => ({ ...values, [selectedProvince.id]: Math.min(100, current + 15) }));
    setNotice(`Dary a jednání posílily loajalitu provincie ${selectedProvince.name}.`);
    setLog(items => [`Správa: místní elity v provincii ${selectedProvince.name} potvrdily věrnost (+15, −60 zl.).`, ...items].slice(0, 12));
  };

  const improveRelation = (id: string) => {
    const other = nations.find(n => n.id === id);
    if (gold < 35) { setNotice("Na diplomatickou misi nemáte dostatek zlata."); return; }
    setRelations(r => ({ ...r, [id]: Math.min(100, (r[id] ?? 0) + 10) }));
    setGold(g => g - 35);
    setNotice(`Vyslali jste poselstvo k dvoru: ${other?.name ?? "sousední mocnost"}.`);
    setLog(items => [`Diplomacie: navázali jste rozhovory s mocností ${other?.name ?? ""}.`, ...items].slice(0, 8));
  };
  const recruit = (kind: "infantry" | "archers" | "cavalry") => {
    const unit = { infantry: { count: 500, cost: 120, label: "pěšáků" }, archers: { count: 300, cost: 150, label: "lučištníků" }, cavalry: { count: 150, cost: 220, label: "jezdců" } }[kind];
    if (gold < unit.cost) { setNotice("Pokladnice nemá dostatek prostředků na tento nábor."); return; }
    if (army + unit.count > 15000) { setNotice("Zemská hotovost dosáhla limitu 15 000 mužů."); return; }
    setGold(g => g - unit.cost); setArmy(a => a + unit.count);
    setUnitCounts(units => ({ ...units, [kind]: units[kind] + unit.count }));
    setNotice(`Povoláno ${unit.count} ${unit.label}. Roční náklady na vojsko se zvýší.`);
    setLog(items => [`Vojsko: povoláno ${unit.count} ${unit.label}.`, ...items].slice(0, 8));
  };
  const disband = () => {
    if (army < 500) { setNotice("V armádě již není dost mužů k propuštění."); return; }
    let remaining = 500;
    setUnitCounts(units => { const next = { ...units }; for (const kind of ["infantry", "archers", "cavalry"] as const) { const removed = Math.min(next[kind], remaining); next[kind] -= removed; remaining -= removed; } return next; });
    setArmy(a => Math.max(0, a - 500));
    setNotice("500 mužů bylo propuštěno, nejprve z pěchoty. Roční náklady se sníží.");
    setLog(items => ["Vojsko: 500 mužů bylo propuštěno do civilního života.", ...items].slice(0, 8));
  };
  const buildMarket = () => {
    if (gold < 180) { setNotice("Na stavbu tržiště nemáte dostatek zlata."); return; }
    setGold(g => g - 180); setBuildings(b => b + 1);
    setNotice("Nové tržiště rozšířilo příjmy panství o 3 zlaté ročně.");
    setLog(items => ["Hospodářství: v Praze bylo založeno nové tržiště.", ...items].slice(0, 8));
  };

  const buildFortification = () => {
    if (selectedProvince.nation !== nationId) { setNotice("Opevnění lze budovat pouze ve vlastních provinciích."); return; }
    const level = fortifications[selectedProvince.id] ?? 0;
    if (level >= 3) { setNotice("Tato provincie již dosáhla nejvyšší úrovně opevnění."); return; }
    const cost = 150 + level * 100;
    if (gold < cost) { setNotice("Pokladnice nemá dostatek zlata na opevnění."); return; }
    setGold(g => g - cost);
    setFortifications(items => ({ ...items, [selectedProvince.id]: level + 1 }));
    setNotice(`Opevnění provincie ${selectedProvince.name} bylo posíleno na úroveň ${level + 1}.`);
    setLog(items => [`Stavitelství: v provincii ${selectedProvince.name} vzniklo opevnění úrovně ${level + 1}.`, ...items].slice(0, 12));
  };

  const mapNodes = useMemo(() => ownedProvinces, [ownedProvinces]);
  const provinceCells = useMemo(() => buildProvinceCells(mapNodes.flatMap(p => { const pos=PROVINCE_COORDS[p.id as keyof typeof PROVINCE_COORDS]; return pos ? [{id:p.id,name:p.name,x:pos[0],y:pos[1],nation:p.nation}] : []; })), [mapNodes]);
  const changeRealm = (id: string) => {
    const realm = nations.find(n => n.id === id);
    if (!realm) return;
    setNationId(id);
    const saved = realmResources[id];
    setGold(saved?.gold ?? realm.gold);
    const nextArmy = saved?.army ?? Number(realm.army.replace(/[^0-9]/g, ""));
    setArmy(nextArmy);
    setUnitCounts(saved?.units ?? { infantry: Math.round(nextArmy * 0.67), archers: Math.round(nextArmy * 0.22), cavalry: nextArmy - Math.round(nextArmy * 0.67) - Math.round(nextArmy * 0.22) });
    const newCapital = ownedProvinces.find(p => p.nation === id)?.id ?? "prague";
    setProvinceId(newCapital);
    setFieldArmyProvince(newCapital);
    setNotice(`Převzali jste vládu: ${realm.name}.`);
  };
  const resolveProvince = () => {
    if (selectedProvince.nation === nationId) { setNotice("Tato provincie již patří vašemu panství."); return; }
    const origin = ownedProvinces.find(p => p.id === fieldArmyProvince && p.nation === nationId && p.neighbors.includes(selectedProvince.id));
    if (!origin) { setNotice("Tažení lze zahájit pouze do sousední provincie. Nejprve rozšiřte své pohraničí."); return; }
    if (army < 500) { setNotice("Vaše vojsko je příliš oslabené k zahájení tažení."); return; }
    const defender = nations.find(n => n.id === selectedProvince.nation);
    const defenderStrength = 1800 + selectedProvince.income * 260 + (fortifications[selectedProvince.id] ?? 0) * 950;
    const readiness = 1 - warWeariness * 0.0025;
    const attackStrength = Math.max(500, (unitCounts.infantry + unitCounts.archers * 1.15 + unitCounts.cavalry * 1.45) * readiness);
    if (gold < 90) { setNotice("Na tažení nemáte dostatek zlata."); return; }
    const success = attackStrength + Math.floor(Math.random() * 2600) > defenderStrength + 1200;
    setGold(g => Math.max(0, g - 90));
    setWarWeariness(value => Math.min(100, value + (success ? 10 : 16)));
    const losses = Math.min(army, Math.floor(350 + Math.random() * 850));
    setArmy(a => Math.max(0, a - losses));
    setUnitCounts(units => { const total = units.infantry + units.archers + units.cavalry || 1; const infLoss = Math.min(units.infantry, Math.round(losses * units.infantry / total)); const archLoss = Math.min(units.archers, losses - infLoss, Math.round(losses * units.archers / total)); const cavLoss = Math.min(units.cavalry, Math.max(0, losses - infLoss - archLoss)); return { infantry: units.infantry - infLoss, archers: units.archers - archLoss, cavalry: units.cavalry - cavLoss }; });
    if (success) {
      setOwnedProvinces(items => items.map(p => p.id === selectedProvince.id ? { ...p, nation: nationId } : p));
      setFieldArmyProvince(selectedProvince.id);
      setNotice(`Vítězství! ${selectedProvince.name} přešla pod vaši správu. Ztráty: ${losses.toLocaleString("cs-CZ")} mužů.`);
      setLog(items => [`Válka: dobyli jste provincii ${selectedProvince.name} od mocnosti ${defender?.name ?? "nepřítele"}.`, ...items].slice(0, 12));
    } else {
      setNotice(`Útok na ${selectedProvince.name} byl odražen. Ztráty: ${losses.toLocaleString("cs-CZ")} mužů.`);
      setLog(items => [`Válka: neúspěšný útok na provincii ${selectedProvince.name}.`, ...items].slice(0, 12));
    }
  };
  return (
    <div className="gs-app">
      <header className="gs-topbar">
        <div className="gs-brand"><div className="gs-crest"><Crown size={24}/></div><div><div className="gs-brand-name">KORUNY EVROPY</div><div className="gs-brand-sub">KRONIKA MOCI A VÁLEK</div></div></div>
        <div className="gs-top-center"><span className="gs-live-dot"/><span>HISTORICKÁ KAMPAŇ</span><i/> <span>{currentEra.tag}</span></div>
        <div className="gs-top-actions"><button aria-label="Nápověda"><CircleHelp size={17}/></button><button aria-label="Nastavení"><Settings2 size={17}/></button><button aria-label="Oznámení"><Bell size={17}/></button><div className="gs-avatar">V</div></div>
      </header>

      <section className="gs-hero">
        <div className="gs-hero-text"><div className="gs-kicker"><span/> EVROPA • {currentEra.tag}</div><h1>{currentEra.title}</h1><p>{currentEra.subtitle}</p><div className="gs-hero-meta"><span><CalendarDays size={15}/> LÉTA PÁNĚ {year}</span><span><Compass size={15}/> STŘEDNÍ EVROPA</span><span><BookOpen size={15}/> HISTORICKÝ REŽIM</span></div></div>
        <div className="gs-hero-event"><div className="gs-event-label"><Sparkles size={14}/> UDÁLOST DOBY</div><div className="gs-event-title">{currentEra.event}</div><p>{currentEra.detail}</p><button onClick={() => setTab("chronicle")}>Otevřít kroniku <ArrowUpRight size={14}/></button></div>
        <div className="gs-hero-year"><span>ROK</span><strong>{year}</strong><small>LETOPIS</small></div>
      </section>

      <div className="gs-commandbar">
        <div className="gs-ruler"><div className="gs-ruler-crest" style={{ background: selectedNation.color }}><Crown size={19}/></div><div><span>VLÁDCE</span><strong>{selectedNation.ruler}</strong><small>{selectedNation.name}</small></div><button className="gs-switch" onClick={() => setShowEraPicker(v => !v)}><ChevronDown size={16}/> ZMĚNIT ÉRU</button></div>
        <div className="gs-resources"><div className="gs-resource"><Coins/><div><span>POKLADNICE</span><strong>{treasury.toLocaleString("cs-CZ")} <small>zl.</small></strong></div></div><div className="gs-resource"><TrendingUp/><div><span>ROČNÍ PŘÍJEM</span><strong>+{annualIncome} <small>zl.</small></strong></div></div><div className="gs-resource"><Shield/><div><span>VOJSKO</span><strong>{army.toLocaleString("cs-CZ")}</strong></div></div><div className="gs-resource"><Scale/><div><span>VÁLEČNÉ VYČERPÁNÍ</span><strong>{warWeariness}<small> / 100</small></strong></div></div><div className="gs-resource"><Flag/><div><span>NEPOKOJE</span><strong>{unrest}<small> / 100</small></strong></div></div><button className="gs-next-year" onClick={endTurn}><Hourglass size={16}/> UKONČIT ROK <ChevronRight size={16}/></button></div>
      </div>

      {showEraPicker && <div className="gs-era-picker"><div className="gs-picker-head"><strong>Vyberte historickou kapitolu</strong><span>Výběr zakládá novou kampaň; politická mapa a seznam mocností jsou zatím zjednodušeným modelem</span></div><div className="gs-era-grid">{eras.map((e, i) => <button key={e.year} className={i === eraIndex ? "active" : ""} onClick={() => selectEra(i)}><span>{e.tag}</span><strong>{e.year}</strong><b>{e.title}</b><small>{e.event}</small></button>)}</div></div>}

      <nav className="gs-tabs">
        {([["overview","Přehled",Landmark],["map","Mapa Evropy",MapPinned],["diplomacy","Diplomacie",Handshake],["economy","Hospodářství",Coins],["chronicle","Kronika",ScrollText]] as const).map(([id,label,Icon]) => <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}><Icon size={16}/>{label}{tab === id && <i/>}</button>)}
      </nav>

      <main className="gs-main">
        <div className="gs-main-heading"><div><div className="gs-section-eyebrow">KRÁLOVSKÁ RADA • {year}</div><h2>{tab === "overview" ? "Přehled panství" : tab === "map" ? "Mapa Evropy" : tab === "diplomacy" ? "Zahraniční vztahy" : tab === "economy" ? "Správa království" : "Kronika událostí"}</h2></div><div className="gs-heading-right"><span className="gs-autosave"><span/> MÍSTNÍ HERNÍ RELACE</span><button className="gs-icon-btn"><Search size={17}/></button></div></div>
        {tab === "overview" && <div className="gs-dashboard">
          <section className="gs-map-card gs-overview-map-card"><div className="gs-card-head"><div><span className="gs-section-eyebrow">GEOGRAFICKÝ PŘEHLED • {year}</span><h3>Evropa podle skutečné geografie</h3></div><button onClick={()=>setTab("map")}>Otevřít podrobnou mapu <ArrowUpRight size={14}/></button></div><div className="gs-overview-real-map"><svg viewBox={`0 0 ${EUROPE_VIEW.width} ${EUROPE_VIEW.height}`} role="img" aria-label="Geografický přehled Evropy"><rect width={EUROPE_VIEW.width} height={EUROPE_VIEW.height} fill="#8eafb0"/><g stroke="#526f70" strokeWidth="1" opacity=".22" strokeDasharray="4 7" pointerEvents="none"><path d="M61 0V780 M265 0V780 M469 0V780 M673 0V780 M878 0V780 M0 41H1000 M0 246H1000 M0 452H1000 M0 658H1000"/></g><g>{EUROPE_COUNTRIES.map(country=><path key={country.iso} d={country.d.join(" ")} fill="#d5c6a5" stroke="#88785e" strokeWidth="1.2" fillRule="evenodd"><title>{country.name}</title></path>)}</g><g fill="#8eafb0" stroke="#71979a" strokeWidth="1" fillRule="evenodd">{EUROPE_LAKES.map((lake,i)=><path key={i} d={lake.d.join(" ")}/>)}</g><g fill="none" stroke="#568c9b" strokeWidth="2.4" strokeLinecap="round">{EUROPE_RIVERS.map((river,i)=><path key={i} d={river.d}/>)}</g><defs><clipPath id="gs-overview-land-clip">{EUROPE_COUNTRIES.map(country=><path key={country.iso} d={country.d.join(" ")} fillRule="evenodd"/>)}</clipPath></defs><g clipPath="url(#gs-overview-land-clip)">{provinceCells.map(cell=>{const owner=nations.find(n=>n.id===cell.nation)??nations[0];return <polygon key={cell.id} points={cell.polygon.map(pt=>`${pt.x},${pt.y}`).join(" ")} fill={owner.color} fillOpacity=".42" stroke="#544b3a" strokeWidth="1.2"/>})}</g><g>{mapNodes.map(p=>{const [x,y]=PROVINCE_COORDS[p.id as keyof typeof PROVINCE_COORDS]??[0,0];return <g key={p.id}><circle cx={x} cy={y} r={provinceId===p.id?9:4} fill={nations.find(n=>n.id===p.nation)?.color??nations[0].color} stroke="#fff1d2" strokeWidth="1.5"/>{provinceId===p.id&&<text x={x+13} y={y-10} fontSize="18" fill="#302b20" stroke="#e9dec5" strokeWidth="5" paintOrder="stroke">{p.name}</text>}</g>})}</g></svg><div className="gs-overview-map-overlay">GEOGRAFIE • HERNI PROVINČNÍ OBLASTI • VLASTNICTVÍ</div></div><div className="gs-map-footer"><span>Vybráno: <b>{selectedProvince.name}</b></span><span>Polní vojsko: <b>{ownedProvinces.find(p=>p.id===fieldArmyProvince)?.name??"—"}</b></span><span className="gs-map-note">Historické politické hranice jsou samostatná datová vrstva.</span></div></section>
          <aside className="gs-side-stack"><section className="gs-card gs-court-card"><div className="gs-card-head"><div><span className="gs-section-eyebrow">VAŠE PANSTVÍ</span><h3>{selectedNation.name}</h3></div><div className="gs-mini-crest" style={{background:selectedNation.color}}><Crown size={17}/></div></div><div className="gs-court-ruler">{selectedNation.ruler}<small>VLÁDNOUCÍ PANOVNÍK</small></div><div className="gs-court-stats"><div><span>Držené provincie</span><b>{ownProvinces.length || "—"}</b></div><div><span>Vojenská síla</span><b>{army.toLocaleString("cs-CZ")}</b></div><div><span>Stabilita země</span><b className={unrest >= 65 ? "gs-red" : unrest >= 35 ? "gs-gold" : "gs-green"}>{unrest >= 65 ? "Nepokoje" : unrest >= 35 ? "Napětí" : "Stabilní"}</b></div></div><button className="gs-outline-wide" onClick={() => setTab("economy")}>Spravovat panství <ChevronRight size={15}/></button></section>
          <section className="gs-card gs-event-card"><div className="gs-section-eyebrow">Z HISTORICKÝCH PRAMENŮ</div><div className="gs-quote-mark">“</div><p>{currentEra.text}</p><div className="gs-event-source">HISTORICKÝ KONTEXT • {year}</div></section></aside>
          <section className="gs-card gs-nations-card"><div className="gs-card-head"><div><span className="gs-section-eyebrow">MOCENSKÁ ROVNOVÁHA</span><h3>Evropské dvory</h3></div><button onClick={() => setTab("diplomacy")}>Diplomatická síť <ArrowUpRight size={14}/></button></div><div className="gs-nation-list">{nations.map(n=><button key={n.id} className={nationId===n.id?"selected":""} onClick={()=>changeRealm(n.id)}><span className="gs-nation-swatch" style={{background:n.color}}/><span className="gs-nation-name"><b>{n.name}</b><small>{n.ruler}</small></span><span className="gs-nation-army"><Shield size={14}/>{n.army}</span><ChevronRight size={15}/></button>)}</div></section>
          <section className="gs-card gs-actions-card"><div className="gs-section-eyebrow">ROZHODNUTÍ RADY</div><h3>Co učiníte dál?</h3><div className="gs-army-composition"><div><b>Pěchota</b><strong>{unitCounts.infantry.toLocaleString("cs-CZ")}</strong><small>500 mužů · 120 zl.</small><button onClick={()=>recruit("infantry")} disabled={gold<120 || army+500>15000}>Povolat pěchotu</button></div><div><b>Lučištníci</b><strong>{unitCounts.archers.toLocaleString("cs-CZ")}</strong><small>300 mužů · 150 zl.</small><button onClick={()=>recruit("archers")} disabled={gold<150 || army+300>15000}>Povolat lučištníky</button></div><div><b>Jízda</b><strong>{unitCounts.cavalry.toLocaleString("cs-CZ")}</strong><small>150 mužů · 220 zl.</small><button onClick={()=>recruit("cavalry")} disabled={gold<220 || army+150>15000}>Povolat jízdu</button></div></div><div className="gs-action-grid"><button onClick={disband} disabled={army<500}><span><Shield/></span><b>Propustit oddíl</b><small>−500 mužů · nižší výdaje</small></button><button onClick={buildMarket}><span><Wheat/></span><b>Rozvíjet obchod</b><small>Nové tržiště · 180 zl.</small></button><button onClick={()=>setTab("diplomacy")}><span><Handshake/></span><b>Vyslat posly</b><small>Upevnit vztahy se sousedy</small></button></div></section>
        </div>}
        {tab === "map" && <section className={`gs-map-card gs-map-detail-stage${mapFocus ? " gs-map-focus" : ""}`}>
  <div className="gs-card-head"><div><span className="gs-section-eyebrow">GEOGRAFICKÁ MAPA • {year}</span><h3>Evropa – skutečný geografický podklad</h3></div><div className="gs-map-head-actions"><input className="gs-map-search" aria-label="Vyhledat provincii" placeholder="Hledat provincii…" list="gs-map-province-options" value={mapSearch} onChange={event => setMapSearch(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { const match = mapNodes.find(p => p.name.toLocaleLowerCase("cs").includes(mapSearch.trim().toLocaleLowerCase("cs"))); if (match) { setProvinceId(match.id); centerMapOn(match.id, 2.15); } } }} /><datalist id="gs-map-province-options">{mapNodes.map(p => <option key={p.id} value={p.name}/>)}</datalist><button onClick={() => centerMapOn("prague",1.9)}>České země <Compass size={14}/></button><button onClick={() => centerMapOn(fieldArmyProvince,2.1)}>U vojska <Swords size={14}/></button><button onClick={() => {setMapZoom(1);setMapPan({x:0,y:0});}}>Celá Evropa <MapPinned size={14}/></button><button onClick={() => setMapFocus(value => !value)}>{mapFocus ? "Zavřít" : "Celá obrazovka"} <MapPinned size={14}/></button></div></div>
  <div className="gs-map-layerbar" role="group" aria-label="Vrstvy mapy"><button className={mapLayer === "political" ? "active" : ""} onClick={() => setMapLayer("political")}>Politická</button><button className={mapLayer === "terrain" ? "active" : ""} onClick={() => setMapLayer("terrain")}>Terén</button><button className={mapLayer === "trade" ? "active" : ""} onClick={() => setMapLayer("trade")}>Obchod a řeky</button><button className={mapLayer === "religion" ? "active" : ""} onClick={() => setMapLayer("religion")}>Náboženství · model</button><button className={mapLayer === "military" ? "active" : ""} onClick={() => setMapLayer("military")}>Vojsko</button><button className={mapLayer === "historical1400" ? "active" : ""} onClick={() => setMapLayer("historical1400")}>Koruna česká · 1400</button><button className={mapShowLabels ? "active" : ""} onClick={() => setMapShowLabels(v=>!v)}>Popisky</button></div>{mapLayer === "historical1400" ? <div className="gs-map-legend" aria-label="Historická legenda"><span><i style={{background:"#b45c4e"}}/>Čechy</span><span><i style={{background:"#c49b51"}}/>Morava</span><span><i style={{background:"#879b70"}}/>Lužice</span><span><i style={{background:"#71899a"}}/>Slezská území</span><span>{historical1400Status === "ready" ? `${historical1400.length} územních polygonů načteno` : historical1400Status === "loading" ? "Načítám historická data…" : "Historická vrstva není dostupná"}</span></div> : <div className="gs-map-legend" aria-label="Legenda mocností">{nations.map(n=><span key={n.id}><i style={{background:n.color}}/>{n.name}</span>)}</div>}
  <div className="gs-map-wrap"><div className="gs-map-paper gs-real-map" tabIndex={0} role="region" aria-label="Interaktivní mapa Evropy. Tažením pozadí posunete mapu, kolečkem přiblížíte, klávesami plus a minus změníte měřítko. Na provincii použijte šipky pro přesun výběru k sousedním oblastem." style={{touchAction:"none",overflow:"hidden",cursor:"grab"}} onPointerDown={event => { if (event.pointerType === "touch" || (event.target instanceof Element && event.target.closest(".gs-province-territories"))) return; mapDragStart.current={x:event.clientX,y:event.clientY,panX:mapPan.x,panY:mapPan.y}; mapDragged.current=false; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={event => { const start=mapDragStart.current; if(!start || event.pointerType === "touch") return; const dx=event.clientX-start.x,dy=event.clientY-start.y; if(Math.abs(dx)+Math.abs(dy)>4) mapDragged.current=true; if(mapDragged.current) setMapPan({x:start.panX+dx,y:start.panY+dy}); }} onPointerUp={() => {mapDragStart.current=null;}} onPointerCancel={() => {mapDragStart.current=null;}} onLostPointerCapture={() => {mapDragStart.current=null;}} onWheel={event => {event.preventDefault();setMapZoom(z => Math.max(.65,Math.min(4.5,Number((z+(event.deltaY<0?.12:-.12)).toFixed(2)))));}} onKeyDown={event => {if(event.key==="+"||event.key==="=") setMapZoom(z=>Math.min(4.5,z+.2)); if(event.key==="-") setMapZoom(z=>Math.max(.65,z-.2)); if(event.key==="Escape") setMapFocus(false);}} onTouchStart={event => {const t=event.touches;const distance=t.length>1?Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY):0;touchStart.current={x:t[0].clientX,y:t[0].clientY,distance,zoom:mapZoom,panX:mapPan.x,panY:mapPan.y};}} onTouchMove={event => {if(!touchStart.current)return;event.preventDefault();const t=event.touches;const start=touchStart.current;if(t.length>1&&start.distance>0){const distance=Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);setMapZoom(Math.max(.65,Math.min(4.5,Number((start.zoom*distance/start.distance).toFixed(2)))));}else if(t.length===1){setMapPan({x:Math.max(-340,Math.min(340,start.panX+t[0].clientX-start.x)),y:Math.max(-280,Math.min(280,start.panY+t[0].clientY-start.y))});}}} onTouchEnd={() => {touchStart.current=null;}}>
    <svg ref={mapSvgRef} viewBox={`0 0 ${EUROPE_VIEW.width} ${EUROPE_VIEW.height}`} role="img" aria-label="Mapa Evropy se skutečnými geografickými obrysy, řekami a herními provinciemi" style={{transform:`translate(${mapPan.x}px,${mapPan.y}px) scale(${mapZoom})`,transformOrigin:"50% 50%"}}>
      <defs><linearGradient id="europeSea" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#9eb8b6"/><stop offset="100%" stopColor="#789da1"/></linearGradient><filter id="realProvinceGlow"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <rect width={EUROPE_VIEW.width} height={EUROPE_VIEW.height} fill="url(#europeSea)"/><g stroke="#526f70" strokeWidth="1" opacity=".24" strokeDasharray="4 7" pointerEvents="none"><path d="M61 0V780 M265 0V780 M469 0V780 M673 0V780 M878 0V780 M0 41H1000 M0 246H1000 M0 452H1000 M0 658H1000"/></g><g fill="#405f60" fontFamily="Manrope,sans-serif" fontSize="10" opacity=".7" pointerEvents="none"><text x="8" y="35">70° N</text><text x="8" y="240">60° N</text><text x="8" y="446">50° N</text><text x="8" y="652">40° N</text><text x="55" y="770">10° W</text><text x="255" y="770">0°</text><text x="458" y="770">10° E</text><text x="660" y="770">20° E</text><text x="865" y="770">30° E</text></g>
      <defs><clipPath id="gs-europe-land-clip">{EUROPE_COUNTRIES.map(country=><path key={country.iso} d={country.d.join(" ")} fillRule="evenodd"/>)}</clipPath></defs><g className="gs-real-countries">{EUROPE_COUNTRIES.map(country=><g key={country.iso}><path d={country.d.join(" ")} fill={mapLayer==="terrain"?"#c9c4a4":"#d9c9a7"} stroke="#82765f" strokeWidth="1.25" fillRule="evenodd" vectorEffect="non-scaling-stroke"><title>{country.name} – moderní geografický obrys</title></path></g>)}</g>
      <g fill="#8eafb0" stroke="#71979a" strokeWidth="1" fillRule="evenodd">{EUROPE_LAKES.map((lake,i)=><path key={i} d={lake.d.join(" ")}/>)}</g>
      <g fill="none" stroke="#568c9b" strokeWidth={mapLayer==="trade"?3.2:2.1} strokeLinecap="round" strokeLinejoin="round" opacity={mapLayer==="terrain"?.72:1}>{EUROPE_RIVERS.map((river,i)=><path key={i} d={river.d} vectorEffect="non-scaling-stroke"><title>{river.name}</title></path>)}</g>
       {mapLayer === "historical1400" && <g className="gs-historical-1400-layer">{historical1400.map((feature, index) => <path key={`${feature.properties.land ?? "land"}-${index}`} d={historicalFeaturePath(feature)} fill={historicalLandColor(feature.properties.land ?? "")} fillOpacity=".66" stroke="#43372c" strokeWidth="1.05" strokeLinejoin="round" fillRule="evenodd" vectorEffect="non-scaling-stroke"><title>{feature.properties.land ?? "Historické území"} · rekonstrukce kolem roku 1400</title></path>)}</g>}
      <g className="gs-map-geolabels" fill="#43534d" fontFamily="Cinzel,serif" fontSize="13" letterSpacing="2" opacity=".8"><text x="355" y="65">EVROPA</text><text x="690" y="560" fontSize="10">ČERNÉ MOŘE</text><text x="245" y="665" fontSize="10">STŘEDOZEMNÍ MOŘE</text><text x="505" y="415" fontSize="10">STŘEDNÍ EVROPA</text><text x="555" y="390" fontSize="10" fill="#326c79" fontStyle="italic">LABE</text><text x="568" y="490" fontSize="10" fill="#326c79" fontStyle="italic">VLTAVA</text><text x="655" y="405" fontSize="10" fill="#326c79" fontStyle="italic">ODRA</text><text x="620" y="475" fontSize="10" fill="#326c79" fontStyle="italic">MORAVA</text><text x="650" y="550" fontSize="10" fill="#326c79" fontStyle="italic">DUNAJ</text><text x="215" y="390" fontSize="16">ANGLIE</text><text x="300" y="515" fontSize="15">FRANCIE</text><text x="470" y="430" fontSize="15">NĚMECKO</text><text x="720" y="350" fontSize="15">POLSKO</text><text x="710" y="515" fontSize="13">UHERSKO</text></g><g transform="translate(945 76)" className="gs-map-compass"><path d="M0 -28 L8 0 0 7 -8 0Z" fill="#725b39"/><path d="M0 28 L8 0 0 -7 -8 0Z" fill="#e9ddc0" stroke="#725b39"/><text x="0" y="-36" textAnchor="middle" fontSize="13" fill="#3c372c" fontWeight="700">N</text></g>
      {mapLayer==="trade"&&<g fill="none" stroke="#a36d42" strokeWidth="2" strokeDasharray="7 7" opacity=".8"><path d="M470 330 Q505 350 540 385 T610 450"/><path d="M440 360 Q400 390 350 410 T280 445"/><path d="M560 400 Q610 385 650 350"/></g>}
      {mapLayer !== "historical1400" && <g clipPath="url(#gs-europe-land-clip)" className="gs-province-territories">{provinceCells.map(cell=>{const owner=nations.find(n=>n.id===cell.nation)??nations[0];const active=provinceId===cell.id;const fill=mapLayer==="religion"?({catholic:"#c9a66b",orthodox:"#8c9fc1",reform:"#7d9e86",protestant:"#7893ad",mixed:"#a98ab0"} as Record<string,string>)[provinceReligion(cell.id,eraIndex)]:owner.color;return <g key={cell.id} data-province-id={cell.id} role="button" tabIndex={0} aria-label={`Vybrat provincii ${cell.name}, vlastník ${owner.name}`} aria-pressed={active} onFocus={()=>setProvinceId(cell.id)} onClick={()=>{if(mapDragged.current){mapDragged.current=false;return;}setProvinceId(cell.id);}} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();setProvinceId(cell.id);return;} if(event.key.startsWith("Arrow")){const next=getDirectionalNeighbor(cell.id,event.key);if(next){event.preventDefault();setProvinceId(next);document.querySelector<SVGGElement>(`[data-province-id="${next}"]`)?.focus();}}}} style={{cursor:"pointer"}}><polygon points={cell.polygon.map(pt=>`${pt.x},${pt.y}`).join(" ")} fill={fill} fillOpacity={mapLayer==="terrain"?.12:active?.72:.36} stroke={active?"#fff0bd":"#4d4638"} strokeWidth={active?3:1.15} strokeOpacity={active?1:.72} vectorEffect="non-scaling-stroke" className="gs-province-polygon"><title>{cell.name} · {owner.name} · {mapLayer==="religion"?"náboženský vliv – orientační model":"herní územní oblast – schematická hranice"}</title></polygon>{mapShowLabels&&(active||mapZoom>1.05)&&<text x={cell.x} y={cell.y-10} textAnchor="middle" fontSize={active?13:10} fill="#302b20" stroke="#e9dec5" strokeWidth="3.5" paintOrder="stroke" fontWeight={active?800:600} pointerEvents="none">{cell.name}</text>}</g>})}</g>}
      <g className="gs-map-strategy-overlay" pointerEvents="none">{mapLayer==="trade"&&<g fill="none" stroke="#9c6132" strokeWidth="3" strokeDasharray="8 6" opacity=".95"><path d="M560 450 Q575 430 610 402 T654 503"/><path d="M560 450 Q535 470 502 490 T313 475"/><path d="M560 450 Q590 455 638 455 T856 636"/></g>}{mapLayer==="military"&&<g><path d={`M${PROVINCE_COORDS[fieldArmyProvince as keyof typeof PROVINCE_COORDS]?.[0]??560} ${PROVINCE_COORDS[fieldArmyProvince as keyof typeof PROVINCE_COORDS]?.[1]??450} L${PROVINCE_COORDS[provinceId as keyof typeof PROVINCE_COORDS]?.[0]??560} ${PROVINCE_COORDS[provinceId as keyof typeof PROVINCE_COORDS]?.[1]??450}`} stroke="#b53f32" strokeWidth="4" strokeDasharray="9 6" fill="none"/><circle cx={PROVINCE_COORDS[fieldArmyProvince as keyof typeof PROVINCE_COORDS]?.[0]??560} cy={PROVINCE_COORDS[fieldArmyProvince as keyof typeof PROVINCE_COORDS]?.[1]??450} r="13" fill="#28251e" stroke="#f3d28a" strokeWidth="3"/><text x={PROVINCE_COORDS[fieldArmyProvince as keyof typeof PROVINCE_COORDS]?.[0]??560} y={(PROVINCE_COORDS[fieldArmyProvince as keyof typeof PROVINCE_COORDS]?.[1]??450)+5} textAnchor="middle" fill="#f3d28a" fontSize="13">⚔</text></g>}{mapLayer==="terrain"&&<g fill="none" stroke="#827a5b" strokeWidth="1.2" opacity=".28"><path d="M440 420 Q470 390 505 420 T570 420 T635 430 M420 455 Q455 425 490 455 T560 455 T630 465 M470 490 Q500 460 535 490 T605 500 T675 490"/></g>}</g><g className="gs-map-citylabels" style={{display:mapShowLabels?"":"none"}} fill="#352f25" fontFamily="Manrope,sans-serif" fontSize="11" fontWeight="700" stroke="#e6d9bb" strokeWidth="3" paintOrder="stroke"><text x={PROVINCE_COORDS.prague[0]+14} y={PROVINCE_COORDS.prague[1]+18}>Praha</text><text x={PROVINCE_COORDS.usti[0]+12} y={PROVINCE_COORDS.usti[1]-12}>Ústí n. L.</text><text x={PROVINCE_COORDS.brno[0]+12} y={PROVINCE_COORDS.brno[1]+18}>Brno</text><text x={PROVINCE_COORDS.ostravsko[0]+12} y={PROVINCE_COORDS.ostravsko[1]+17}>Ostrava</text><text x={PROVINCE_COORDS.london[0]+12} y={PROVINCE_COORDS.london[1]+15}>Londýn</text><text x={PROVINCE_COORDS.paris[0]+12} y={PROVINCE_COORDS.paris[1]+15}>Paříž</text></g>
    </svg>
    <div className="gs-map-zoom"><button aria-label="Přiblížit" onClick={()=>setMapZoom(z=>Math.min(4.5,z+.18))}>+</button><span>{Math.round(mapZoom*100)} %</span><button aria-label="Oddálit" onClick={()=>setMapZoom(z=>Math.max(.65,z-.18))}>−</button><button aria-label="Obnovit mapu" onClick={()=>{setMapZoom(1);setMapPan({x:0,y:0});}}>↺</button></div>
    <div className="gs-map-caption">PODKLAD: NATURAL EARTH 1:10M + 1:50M • VÝBĚR PROVINCIE • ⚔ POLOHA POLNÍHO VOJSKA</div>
  </div></div>
  <div className="gs-map-footer"><span>Vybráno: <b>{selectedProvince.name}</b></span><span>Vlastník: <b>{selectedOwner.name}</b> · +{selectedProvince.income} zl./rok</span><span>Polní vojsko: <b>{ownedProvinces.find(p=>p.id===fieldArmyProvince)?.name??"—"}</b></span><button className="gs-map-detail-jump" onClick={()=>document.getElementById("gs-province-detail")?.scrollIntoView({behavior:"smooth",block:"start"})}>Správa provincie <ArrowUpRight size={14}/></button><span className="gs-map-note">Pobřeží a řeky: Natural Earth. Barevné oblasti v herních vrstvách jsou schematické Voroného členění. Historická vrstva 1400 zobrazuje publikovanou GIS rekonstrukci; hranice středověkých držav nejsou vždy ostré. <a href={HISTORICAL_CARTOGRAPHY.availableVectorReconstructions[0].recordUrl} target="_blank" rel="noreferrer">Vokurka &amp; Dufková, rekonstrukce zemí Koruny české kolem 1400 (CC BY 4.0)</a> — CC BY 4.0; plná geometrie a optimalizovaná mapová kopie jsou součástí hry.</span></div>
</section>}{tab === "map" && <div className="gs-two-col"><section className="gs-card gs-map-detail"><div className="gs-card-head"><div><span className="gs-section-eyebrow">ÚZEMÍ A HRANICE</span><h3>Provinční přehled</h3></div><span className="gs-map-badge">{ownedProvinces.length} PROVINCIÍ</span></div><div className="gs-province-grid">{ownedProvinces.map(p=>{const owner=nations.find(n=>n.id===p.nation)!;return <button key={p.id} className={provinceId===p.id?"active":""} onClick={()=>setProvinceId(p.id)}><i style={{background:owner.color}}/><b>{p.name}</b><small>{owner.name}</small><span>+{p.income} zl. / rok</span></button>})}</div></section><section id="gs-province-detail" className="gs-card gs-province-detail"><div className="gs-section-eyebrow">VYBRANÁ PROVINCIE</div><h3>{selectedProvince.name}</h3><div className="gs-province-banner" style={{background:selectedOwner.color}}><Castle size={34}/><span>{selectedOwner.name}</span></div><p>{selectedProvince.desc}</p><div className="gs-province-stats"><div><span>Obyvatelstvo</span><b>{selectedProvince.people}</b></div><div><span>Roční výnos</span><b>{selectedProvince.income} zl.</b></div><div><span>Vlastník</span><b>{selectedOwner.name}</b></div><div><span>Loajalita</span><b>{provinceLoyalty[selectedProvince.id] ?? 60}/100</b></div><div><span>Opevnění</span><b>Úroveň {fortifications[selectedProvince.id] ?? 0} / 3</b></div><div><span>Dosah polního vojska</span><b>{selectedProvince.id === fieldArmyProvince ? "Vojsko je zde" : ownedProvinces.find(p => p.id === fieldArmyProvince)?.neighbors.includes(selectedProvince.id) && selectedProvince.nation === nationId ? "Dostupná pochodová cesta" : ownedProvinces.find(p => p.id === fieldArmyProvince)?.neighbors.includes(selectedProvince.id) ? "Na hranici nepřítele" : "Mimo dosah"}</b></div></div><div className="gs-field-army-card"><div className="gs-field-army-icon"><Swords size={19}/></div><div><b>Polní vojsko</b><span>{ownedProvinces.find(p => p.id === fieldArmyProvince)?.name ?? "Neznámá poloha"} · {army.toLocaleString("cs-CZ")} mužů</span><small>{selectedProvince.id === fieldArmyProvince ? "Vojsko se nachází v této provincii." : selectedProvince.nation === nationId && selectedProvince.neighbors.includes(fieldArmyProvince) ? "Přátelské území v dosahu pochodu." : "Přesun je možný do sousední vlastní provincie."}</small></div></div>{selectedProvince.nation === nationId && selectedProvince.id !== fieldArmyProvince && selectedProvince.neighbors.includes(fieldArmyProvince) && <button className="gs-outline-wide gs-move-army" onClick={() => {setFieldArmyProvince(selectedProvince.id);setNotice(`Polní vojsko se přesunulo do provincie ${selectedProvince.name}.`);setLog(items => [`Vojsko: přesun do provincie ${selectedProvince.name}.`, ...items].slice(0,12));}}><Compass size={15}/> Přesunout vojsko sem</button>}{selectedProvince.nation !== nationId && <button className="gs-outline-wide gs-conquer" onClick={resolveProvince} disabled={army < 500 || gold < 90 || !ownedProvinces.some(p => p.id === fieldArmyProvince && p.nation === nationId && p.neighbors.includes(selectedProvince.id))}> <Swords size={15}/> Zahájit tažení · 90 zl.</button>}{selectedProvince.nation === nationId && <button className="gs-outline-wide" onClick={improveProvinceLoyalty} disabled={gold < 60 || (provinceLoyalty[selectedProvince.id] ?? 60) >= 100}><Users size={15}/> Posílit loajalitu · 60 zl.</button>}{selectedProvince.nation === nationId && <button className="gs-outline-wide" onClick={buildFortification} disabled={(fortifications[selectedProvince.id] ?? 0) >= 3 || gold < 150 + (fortifications[selectedProvince.id] ?? 0) * 100}><Castle size={15}/> Posílit opevnění · {150 + (fortifications[selectedProvince.id] ?? 0) * 100} zl.</button>}<button className="gs-outline-wide" onClick={()=>setTab("diplomacy")}>Jednat s vlastníkem <Handshake size={15}/></button></section></div>}
        {tab === "diplomacy" && <div className="gs-card gs-full-card"><div className="gs-card-head"><div><span className="gs-section-eyebrow">VYSLANECTVÍ A SMLOUVY</span><h3>Vztahy evropských dvorů</h3></div><span className="gs-map-badge">DIPLOMACIE</span></div><div className="gs-diplomacy-list">{nations.filter(n=>n.id!==nationId).map(n=>{const value=relations[n.id]??0;return <div className="gs-diplomacy-row" key={n.id}><i style={{background:n.color}}/><div className="gs-dip-name"><b>{n.name}</b><small>{n.ruler}</small></div><div className="gs-relation"><div><span>VZTAHY</span><b>{value>50?"Přátelské":value>15?"Srdečné":value>=0?"Neutrální":"Napjaté"}</b></div><div className="gs-meter"><i style={{width:`${Math.max(4,Math.min(100,(value+100)/2))}%`}}/></div></div><button onClick={()=>improveRelation(n.id)} disabled={gold<35}>Vyslat poselstvo · 35 zl.</button></div>})}</div></div>}
        {tab === "economy" && <div className="gs-two-col"><section className="gs-card gs-full-card"><div className="gs-section-eyebrow">KRÁLOVSKÁ POKLADNICE</div><h3>Hospodářství a rozvoj</h3><div className="gs-economy-total"><Coins size={27}/><div><span>DISPONIBILNÍ PROSTŘEDKY</span><strong>{gold.toLocaleString("cs-CZ")} <small>zlatých</small></strong></div></div><div className="gs-economy-row"><span>Výnosy panství</span><b>+{annualIncome} zl. / rok</b></div><div className="gs-economy-row"><span>Správa a vojsko</span><b className="gs-red">−{annualUpkeep} zl. / rok</b></div><div className="gs-economy-row"><span>Vnitřní nepokoje</span><b>{unrest}/100</b></div><div className="gs-section-eyebrow">DAŇOVÁ POLITIKA</div><div className="gs-tax-options"><button className={taxPolicy === "light" ? "active" : ""} onClick={() => setTaxPolicy("light")}><b>Mírné dávky</b><small>−15 % příjmů · nižší napětí</small></button><button className={taxPolicy === "normal" ? "active" : ""} onClick={() => setTaxPolicy("normal")}><b>Běžné dávky</b><small>Vyvážený výběr</small></button><button className={taxPolicy === "heavy" ? "active" : ""} onClick={() => setTaxPolicy("heavy")}><b>Vysoké dávky</b><small>+20 % příjmů · vyšší nepokoje</small></button></div><div className="gs-investment"><div className="gs-invest-icon"><Flag/></div><div><b>Uklidnit zemi</b><small>Mimořádné dávky a smírčí jednání sníží nepokoje o 18 bodů.</small></div><button onClick={calmUnrest} disabled={gold<80 || unrest<5}>−18 · 80 zl.</button></div><div className="gs-economy-row total"><span>Čistý roční výnos</span><b className={annualIncome-annualUpkeep>=0?"gs-green":"gs-red"}>{annualIncome-annualUpkeep>=0?"+":""}{annualIncome-annualUpkeep} zl.</b></div></section><section className="gs-card gs-full-card"><div className="gs-section-eyebrow">INVESTICE</div><h3>Rozvoj země</h3><div className="gs-investment"><div className="gs-invest-icon"><Wheat/></div><div><b>Tržiště a obchodní stezky</b><small>Každé tržiště zvyšuje roční příjem o 3 zlaté.</small></div><button onClick={buildMarket} disabled={gold<180}><Plus size={14}/> 180 zl.</button></div><div className="gs-investment"><div className="gs-invest-icon"><Castle/></div><div><b>Pohraniční opevnění</b><small>Vyberte vlastní provincii na mapě. Každá úroveň zvyšuje obranu při nepřátelském útoku.</small></div><button onClick={()=>setTab("map")}><ArrowUpRight size={14}/> Správa</button></div><div className="gs-investment"><div className="gs-invest-icon"><Users/></div><div><b>Královská hotovost</b><small>500 nových pěšáků do zemského vojska.</small></div><button onClick={() => recruit("infantry")} disabled={gold<120 || army+500>15000}><Plus size={14}/> 500 pěšáků · 120 zl.</button></div></section></div>}
        {tab === "chronicle" && <div className="gs-two-col"><section className="gs-card gs-full-card"><div className="gs-section-eyebrow">LETOPISECKÝ ZÁPIS</div><h3>{currentEra.event}</h3><p className="gs-chronicle-lead">{currentEra.detail}</p><div className="gs-chronicle-date"><CalendarDays size={16}/> Historický mezník · {currentEra.year}</div><div className="gs-divider"/><div className="gs-section-eyebrow">UDÁLOSTI VAŠEHO PANOVÁNÍ</div><div className="gs-log">{log.map((entry,i)=><div key={i}><span>{i===0?"NYNÍ":"ZÁZNAM"}</span><p>{entry}</p></div>)}</div></section><section className="gs-card gs-full-card"><div className="gs-section-eyebrow">ČASOVÁ OSA EVROPY</div><h3>Od Hastingsu k Vestfálu</h3><div className="gs-timeline">{eras.map((e,i)=><button key={e.year} className={i===eraIndex?"active":""} onClick={()=>selectEra(i)}><span>{e.year}</span><i/><div><b>{e.event}</b><small>{e.title}</small></div></button>)}</div></section></div>}
        <div className="gs-notice"><Sparkles size={15}/><span>{notice}</span><button onClick={()=>setNotice("Rada čeká na vaše rozhodnutí.")}>Rozumím</button></div>
      </main>
      <footer className="gs-footer"><div><Crown size={15}/> KORUNY EVROPY <span>— HISTORICKÁ GRAND STRATEGIE</span></div><span>VERZE 2.0 • KRONIKA EVROPY</span></footer>
    </div>
  );
}
