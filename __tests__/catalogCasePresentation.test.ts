import { existsSync } from "node:fs";
import inventory from "../src/data/catalogCasePresentation.json";
import fixtures from "./fixtures/catalog-review-cases.json";
import {
  catalogPresentationFor,
  catalogSceneForCase,
} from "../src/data/catalogCasePresentation";
import { caseEquipmentFor } from "../src/components/proto/casePresentation";
const record = (id: number) => fixtures.find((r) => r.id === id)!;
describe("reviewed catalog scope and animation", () => {
  test("all 520 existing identities have an explicit presentation decision", () => {
    expect(Object.keys(inventory)).toHaveLength(520);
    for (const row of Object.values(inventory)) {
      expect(row.identity.length).toBeGreaterThan(3);
      if (row.asset && !["optical", "rack", "server"].includes(row.asset))
        expect(existsSync(`src/assets/catalog-scenes/${row.asset}.webp`)).toBe(
          true,
        );
    }
  });
  test.each(fixtures.map((f) => [f.id]))(
    "changed source cannot inherit review for %s",
    (id) => {
      const r = record(id as number);
      expect(catalogPresentationFor(r)).toBeDefined();
      expect(
        catalogPresentationFor({
          ...r,
          summary: r.summary + " Nuevo alcance eléctrico.",
        }),
      ).toBeUndefined();
      expect(
        catalogPresentationFor({ ...r, client: "Otro cliente" }),
      ).toBeUndefined();
    },
  );
  test.each([3613, 3616])(
    "optical connectors %s never become workstations",
    (id) => {
      expect(caseEquipmentFor(record(id)).partes.map((p) => p.key)).toEqual([
        "fibra",
      ]);
    },
  );
  test.each([3260, 3665, 3671])(
    "telephone PBX %s never becomes a fire panel",
    (id) => {
      expect(
        caseEquipmentFor(record(id)).partes.some((p) => p.code === "107"),
      ).toBe(false);
      expect(catalogSceneForCase(record(id))?.asset).toBe("pbx");
    },
  );
  test("SDI in an access-control room is a fire detection job", () => {
    expect(catalogSceneForCase(record(3111))?.asset).toBe("fire-panel");
    expect(
      caseEquipmentFor(record(3111)).partes.some((p) => p.key === "acceso"),
    ).toBe(false);
  });
  test("DVR disk replacement and CCTV cable replacement use the intervened part", () => {
    expect(catalogSceneForCase(record(3591))?.asset).toBe("drive-v2");
    for (const id of [3358, 3385])
      expect(catalogSceneForCase(record(id))?.asset).toBe("cctv-termination");
  });
  test("company and sector metadata cannot invent CCTV or SDI", () => {
    expect(caseEquipmentFor(record(3143)).partes.map((p) => p.key)).toEqual([
      "fibra",
    ]);
    expect(
      caseEquipmentFor(record(3281)).partes.some((p) => p.key === "camara"),
    ).toBe(false);
  });
  test.each([3636, 3300, 3419])(
    "quotation, exclusion or contradictory scope %s stays still",
    (id) => {
      expect(catalogSceneForCase(record(id))).toBeUndefined();
    },
  );
  test("attendance does not imply opening a door", () => {
    for (const id of [3211, 3430]) {
      const c = catalogSceneForCase(record(id));
      expect(c?.kind).toBe("attendance");
      expect(JSON.stringify(c)).not.toMatch(/habilita|puerta|apertura/);
    }
  });
  test("barcode readers and software modules do not become security hardware", () => {
    for (const id of [3604, 3667])
      expect(
        caseEquipmentFor(record(id)).partes.some((p) =>
          ["acceso", "camara"].includes(p.key),
        ),
      ).toBe(false);
    for (const id of [3507, 3529])
      expect(
        caseEquipmentFor(record(id)).partes.some((p) => p.code === "107"),
      ).toBe(false);
  });
});

test.each([
  [3405, "raised-floor"],
  [3576, "halogen-tripod"],
  [3673, "phone-power-supply"],
  [3581, "capacitor-bank"],
  [3577, "capacitor-bank"],
])("specific physical scope %s uses its own equipment", (id, asset) => {
  const scene = catalogSceneForCase(record(id as number));
  expect(scene?.asset).toBe(asset);
  expect(JSON.stringify(scene)).not.toMatch(/LED|UPS|batería/);
});

import productionIdentities from "./fixtures/catalog-production-identities.json";
import { catalogOperationsForCase } from "../src/data/catalogCasePresentation";

describe("reviewed public CMS variants", () => {
  test.each(productionIdentities)(
    "matches reviewed public identity $id and rejects scope changes",
    (story) => {
      expect(catalogPresentationFor(story)).toBeDefined();
      for (const change of [
        { client: "Otro cliente" },
        { title: story.title + " otro alcance" },
        { summary: story.summary + " Se excluye todo el equipamiento." },
      ]) {
        expect(catalogPresentationFor({ ...story, ...change })).toBeUndefined();
      }
    },
  );
  test.each([
    [3176, "drive-v2"],
    [3334, "drive-v2"],
    [3622, "server"],
    [3376, "desktop"],
  ])("equipment in %s is not inferred from a legacy category", (id, asset) => {
    const story = productionIdentities.find((r) => r.id === id)!;
    expect(catalogSceneForCase(story)?.asset).toBe(asset);
    expect(catalogOperationsForCase(story)).toBeUndefined();
    expect(
      caseEquipmentFor(story).partes.some((p) =>
        ["camara", "central"].includes(p.key),
      ),
    ).toBe(false);
  });
  test("webcams and barcode readers do not imply a software implementation", () => {
    const story = productionIdentities.find((r) => r.id === 3604)!;
    expect(catalogOperationsForCase(story)).toBeUndefined();
    expect(catalogSceneForCase(story)).toBeUndefined();
  });
});

describe("specific scope for monitoring, canalization and supplies", () => {
  test("monitoring demonstrates live views without claiming a recording review", () => {
    const story = {
      id: 3095,
      client: "Aeropuertos Argentina 2000",
      title: "Gestión y monitoreo de seguridad electrónica, febrero 2025",
      summary: "",
    };
    expect(catalogSceneForCase(story)?.caseDemo).toBe("camera-monitoring");
    expect(catalogSceneForCase({ ...story, title: "Provisión de insumos" })).toBeUndefined();
  });

  test("a detection conduit never claims a structured data network", () => {
    const story = {
      id: 3295,
      client: "Bodega Caro",
      title: "Canalización y cableado para traslado de central de detección de incendios",
      summary: "Canalización y cableado para el traslado de una central de detección de incendios.",
    };
    expect(catalogSceneForCase(story)?.caseDemo).toBe("alarm-conduit");
    expect(catalogPresentationFor(story)?.parts.map(({ code }) => code)).toEqual(["107", "107", "107"]);
  });

  test("named enclosures stay static and unspecified supplies have no demonstration", () => {
    const enclosure = productionIdentities.find(({ id }) => id === 3589)!;
    expect(catalogSceneForCase(enclosure)).toMatchObject({
      kind: "product", asset: "weatherproof-enclosure",
    });
    expect(catalogSceneForCase(enclosure)?.caseDemo).toBeUndefined();
    for (const caseId of [3164, 3221]) {
      expect(catalogSceneForCase(productionIdentities.find(({ id }) => id === caseId)!)).toBeUndefined();
    }
  });
});

describe("distinct presentations for installation and optical supplies", () => {
  test("reviewed rack relocation and fiber deployment use their own scenes", () => {
    const rack = productionIdentities.find(({ id }) => id === 3228)!;
    const fiber = productionIdentities.find(({ id }) => id === 3127)!;
    expect(catalogSceneForCase(rack)?.caseDemo).toBe("rack-relocation");
    expect(catalogSceneForCase(fiber)?.caseDemo).toBe("fiber-deployment");
  });

  test("the SFP-only summary cannot inherit the broader installation scene", () => {
    const supply = productionIdentities.find(({ id }) => id === 3143)!;
    expect(catalogSceneForCase(record(3143))?.caseDemo).toBe("fiber-deployment");
    expect(catalogSceneForCase(supply)).toBeUndefined();
    expect(catalogPresentationFor(supply)?.parts).toEqual([
      { key: "fibra", code: "101", label: "Módulo óptico SFP" },
    ]);
  });

  test.each([[3613, "optical-lc"], [3616, "optical-sc"]])(
    "connector %s uses a static picture of its own format",
    (id, asset) => {
      const scene = catalogSceneForCase(record(id as number));
      expect(scene).toMatchObject({ asset, kind: "product" });
      expect(scene?.caseDemo).toBeUndefined();
    },
  );
});

describe("detection scenes distinguish maintenance, repair and installation", () => {
  test.each([
    [{
      id: 3097, client: "Aeropuertos Argentina 2000",
      title: "Mantenimiento SDI en Mendoza, Tucumán, Jujuy y La Pampa", summary: "",
    }, "fire-maintenance", ["Estado", "Prueba", "Registro"]],
    [{
      id: 3134, client: "Allex S.A.",
      title: "Reparación de central de detección de incendio Firewarden 100X",
      summary: "Reparación de una central de detección de incendio Firewarden 100X",
    }, "fire-panel-repair", ["Falla", "Diagnóstico", "Comprobación"]],
    [{
      id: 3487, client: "Hospital A Italo Perrupato",
      title: "Instalación de detectores de humo", summary: "",
    }, "smoke-detector-mount", ["Base", "Acople", "Identificación"]],
  ] as const)("assigns a sequence to the reviewed scope", (story, demo, steps) => {
    const scene = catalogSceneForCase(story);
    expect(scene?.caseDemo).toBe(demo);
    expect(scene?.steps.map(([label]) => label)).toEqual(steps);
    expect(catalogSceneForCase({ ...story, summary: "Provisión de insumos" })).toBeUndefined();
  });

  test("keeps the inventory and verified identity for Assistance SDI", () => {
    const story = {
      id: 3216, client: "Hospital A Italo Perrupato",
      title: "Asistencia técnica SDI",
      summary: "Asistencia técnica SDI para Hospital A Italo Perrupato.",
    };
    expect(catalogPresentationFor(story)?.parts).toEqual([
      { key: "maletin", code: "107", label: "Soporte técnico" },
    ]);
    expect(catalogSceneForCase(story)).toBeUndefined();
    expect(catalogOperationsForCase(story)).toBeUndefined();
  });
});

describe("network scenes distinguish signal, last drop and data outlets", () => {
  test("optical signal and FTTH have separate paths", () => {
    const link = {
      id: 3068, client: "Aeropuertos Argentina 2000",
      title: "Implementación de redes de datos y fibra óptica · 25 de abril de 2025", summary: "",
    };
    const lastDrop = {
      id: 3403, client: "Cliente Confidencial",
      title: "Tendido de red de FTTH en Guaymallén", summary: "",
    };
    const meter = {
      id: 3074, client: "FUESMEN - Fundación Escuela Medicina Nuclear",
      title: "Implementación de Redes de Datos y Fibra Óptica", summary: "",
    };
    expect(catalogSceneForCase(link)).toMatchObject({ caseDemo: "optical-signal", title: "Una señal óptica une los dos extremos." });
    expect(catalogSceneForCase(meter)).toMatchObject({ caseDemo: "optical-meter", title: "Cuánta potencia llega por la fibra." });
    expect(catalogSceneForCase(lastDrop)).toMatchObject({ caseDemo: "ftth-last-drop", subject: "Última milla FTTH", enquiry: { serviceCode: "101" } });
    expect(catalogPresentationFor(lastDrop)?.parts).toHaveLength(1);
    expect(catalogSceneForCase({ ...lastDrop, summary: "Provisión de un adaptador." })).toBeUndefined();
  });

  test("data cabling and relocation use different examples", () => {
    const installation = {
      id: 3073, client: "FUESMEN Fundación Escuela Medicina Nuclear",
      title: "Cableado estructurado en el Hospital Escuela de Salud Mental", summary: "",
    };
    const relocation = {
      id: 3609, client: "Kamet SACI", title: "Reubicación de puesto de datos", summary: "",
    };
    expect(catalogSceneForCase(installation)?.caseDemo).toBe("wall-data");
    expect(catalogSceneForCase(relocation)?.caseDemo).toBe("relocated-data-outlet");
  });

  test("quantities for optical supplies stay attached to the two documented components", () => {
    const parts = {
      id: 3322, client: "Municipalidad de Gral. San Martín",
      title: "10 patchcords SC-LC monomodo y 3 botellones de 24 fibras", summary: "",
    };
    expect(catalogSceneForCase(parts)).toBeUndefined();
    expect(catalogPresentationFor(parts)?.parts.map(({ qty }) => qty)).toEqual([10, 3]);
    expect(catalogPresentationFor({ ...parts, client: "Otro cliente" })).toBeUndefined();
  });
});

describe("CCTV and audio maintenance visuals match the work", () => {
  test("the cabling example retains the documented number of cameras", () => {
    const work = {
      id: 3117, client: "José Nucete e Hijos S.A.",
      title: "Recableado de ocho cámaras de CCTV",
      summary: "Recableado de ocho cámaras de CCTV en la fábrica de José Nucete e Hijos.",
    };
    expect(catalogSceneForCase(work)?.caseDemo).toBe("cctv-cable-path");
    expect(catalogPresentationFor(work)?.parts).toEqual([
      { key: "camara", code: "102", label: "Cámaras de CCTV recableadas", qty: 8 },
    ]);
  });

  test("replacing a DVR demonstrates the inputs rather than looking up recorded footage", () => {
    const work = {
      id: 3365, client: "Finca Lecumberri S.R.L.", title: "Reemplazo de grabador DVR",
      summary: "Reemplazo de un grabador DVR para Finca Lecumberri.",
    };
    const scene = catalogSceneForCase(work);
    expect(scene?.caseDemo).toBe("cctv-recorder-change");
    expect(scene?.steps.map(([label]) => label)).toEqual(["Entradas", "Grabador", "Comprobación"]);
    expect(catalogSceneForCase({ ...work, client: "Otro cliente" })).toBeUndefined();
  });

  test("a supply, connector and balun remain visible in the exact scope", () => {
    const work = {
      id: 3598, client: "José Nucete e Hijos S.A.",
      title: "Reemplazo de fuente, conector y balun", summary: "",
    };
    expect(catalogSceneForCase(work)).toBeUndefined();
    expect(catalogPresentationFor(work)?.parts.map(({ label }) => label)).toEqual([
      "Fuente, conector y balun de CCTV",
    ]);
  });
});

describe("the scene reflects whether the record describes operation or equipment", () => {
  test("a viewing workstation uses live views and retains its exact inventory", () => {
    const work = {
      id: 3631, client: "Los Silos Club S.A.",
      title: "Computadora para visualizar cámaras de CCTV", summary: "",
    };
    expect(catalogSceneForCase(work)?.caseDemo).toBe("camera-monitoring");
    expect(catalogPresentationFor(work)?.parts).toEqual([
      { key: "puesto", code: "105", label: "Puesto de visualización de CCTV" },
    ]);
  });

  test("manual devices stay static while the documented valve link gets a signal example", () => {
    const manual = {
      id: 3508, client: "Cliente Confidencial", title: "Pulsadores manuales SDI", summary: "",
    };
    const valve = {
      id: 3511, client: "Cliente Confidencial",
      title: "Acondicionamiento de válvulas y sistema de detección de incendios",
      summary: "Acondicionamiento de válvulas y vinculación con el sistema de detección de incendios.",
    };
    expect(catalogSceneForCase(manual)).toMatchObject({ kind: "product", asset: "manual-call-point" });
    expect(catalogSceneForCase(manual)?.caseDemo).toBeUndefined();
    expect(catalogSceneForCase(valve)?.caseDemo).toBe("fire-valve-supervision");
    expect(catalogSceneForCase({ ...valve, summary: "Se adquirieron insumos." })).toBeUndefined();
  });

  test("an acquisition retains both systems without presenting a commissioned installation", () => {
    const work = {
      id: 3267, client: "Administración Federal de Ingresos Públicos",
      title: "Adquisición de un sistema contra incendios y CCTV",
      summary: "Adquisición de un sistema contra incendios y un sistema de CCTV.",
    };
    expect(catalogPresentationFor(work)?.parts.map(({ label }) => label)).toEqual([
      "Sistema contra incendios", "CCTV",
    ]);
    expect(catalogSceneForCase(work)).toBeUndefined();
  });
});

describe("maintenance and call visuals follow the documented task", () => {
  test("a SIP trunk receives a signalling example for the verified hospital record", () => {
    const trunk = {
      id: 3282, client: "Hospital Teodoro Schestakow",
      title: "Puesta en marcha trama SIP central telefónica", summary: "",
    };
    const scene = catalogSceneForCase(trunk);
    expect(scene?.caseDemo).toBe("sip-trunk-call");
    expect(scene?.steps.map(([label]) => label)).toEqual(["Señalización", "Destino", "Conversación"]);
    expect(catalogSceneForCase({ ...trunk, title: "Provisión de insumos" })).toBeUndefined();
  });

  test("confirmed maintenance has a distinct scene from a supplied capacitor bank", () => {
    const work = {
      id: 3577, client: "Cliente Confidencial", title: "Mantenimiento de tableros de bancos de capacitores",
      summary: "Mantenimiento de cuatro tableros de banco de capacitores",
    };
    const scene = catalogSceneForCase(work);
    expect(scene?.caseDemo).toBe("capacitor-maintenance");
    expect(scene?.steps.map(([label]) => label)).toEqual(["Etapas", "Indicaciones", "Registro"]);
    expect(catalogPresentationFor(work)?.parts[0].qty).toBe(4);
    expect(catalogSceneForCase(record(3581))?.caseDemo).toBeUndefined();
  });

  test("DVR maintenance demonstrates a new recording after the disk replacement", () => {
    const work = {
      id: 3591, client: "Aeropuertos Argentina 2000",
      title: "Discos para grabadores DVR", summary: "Provisión y reemplazo de discos duros para DVR",
    };
    const scene = catalogSceneForCase(work);
    expect(scene?.caseDemo).toBe("dvr-disk-replacement");
    expect(scene?.steps[2]?.[1]).toMatch(/grabación nueva/);
  });
});
