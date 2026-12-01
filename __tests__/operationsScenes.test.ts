import {
  operationsSceneForService,
  operationsSceneForCase,
} from "../src/data/operationsScenes";
const mail = {
  id: 3128,
  client: "Eqalq S.R.L.",
  title: "Configuración de correo y carpetas compartidas",
  summary: "Google Drive y permisos de acceso",
  serviceCodes: ["105"],
};
const payment = {
  id: 3529,
  client: "Cliente Confidencial",
  title:
    "Integración de Mercado Pago [API] al Módulo de Creación de Notas de Pedido",
  summary: "Integración por API",
  serviceCodes: ["104"],
};
const hosting = {
  id: 3083,
  client: "Municipalidad Guaymallén",
  title: "Alojamiento y mantenimiento de la página web municipal",
  summary: "",
  serviceCodes: ["104", "105"],
};
describe("reviewed operational scenes", () => {
  test("the three services have distinct purposes", () => {
    expect(
      ["104", "105", "106"].map(
        (code) => operationsSceneForService(code)?.kind,
      ),
    ).toEqual(["software", "support", "consulting"]);
    expect(operationsSceneForService("102")).toBeUndefined();
  });
  test("mail shows permissions rather than a generic hardware incident", () => {
    expect(operationsSceneForCase(mail)?.kind).toBe("workspace");
    expect(
      operationsSceneForCase({ ...mail, client: "Otro cliente" }),
    ).toBeUndefined();
  });
  test("payment scope admits an exchange, never an invented paid status", () => {
    const scene = operationsSceneForCase(payment);
    expect(scene?.kind).toBe("payments");
    expect(JSON.stringify(scene)).not.toMatch(
      /pago aprobado|cobro confirmado|transacción exitosa/i,
    );
    expect(
      operationsSceneForCase({
        ...payment,
        title: "Nueva instalación eléctrica",
        summary: "",
      }),
    ).toBeUndefined();
  });
  test("hosting is gated by client, service and recorded scope", () => {
    expect(operationsSceneForCase(hosting)?.kind).toBe("hosting");
    expect(
      operationsSceneForCase({ ...hosting, client: "Cliente Confidencial" }),
    ).toBeUndefined();
    expect(
      operationsSceneForCase({ ...hosting, serviceCodes: ["101"] }),
    ).toBeUndefined();
    expect(
      operationsSceneForCase({
        ...hosting,
        title: "Soporte técnico",
        summary: "",
      }),
    ).toBeUndefined();
  });
  test("a different record cannot inherit the scene by keyword", () => {
    expect(operationsSceneForCase({ ...mail, id: 9999 })).toBeUndefined();
  });
});

import { catalogOperationsForCase, catalogSceneForCase } from "../src/data/catalogCasePresentation";
import fixtures from "./fixtures/catalog-review-cases.json";

describe("support scenes reflect verified operation", () => {
  it("uses event assistance for an event and discards changed scope", () => {
    const event = fixtures.find(({ id }) => id === 3281)!;
    const scene = catalogOperationsForCase(event);
    expect(scene?.demo).toBe("support-event");
    expect(scene?.steps.map(([label]) => label)).toEqual(["Preparación", "Operación", "Asistencia"]);
    expect(catalogOperationsForCase({ ...event, summary: "Se contrató un nuevo enlace de fibra." })).toBeUndefined();
  });

  it("keeps a software support request on the workstation", () => {
    const office = {
      id: 3125,
      client: "Municipalidad Guaymallén",
      title: "Soporte técnico para un sistema municipal",
      summary: "La Municipalidad de Guaymallén contrató soporte técnico para uno de sus sistemas.",
    };
    expect(catalogOperationsForCase(office)?.demo).toBe("support-workstation");
    expect(operationsSceneForService("105")?.demo).toBe("support-diagnostics");
  });

  it("does not animate generic assistance without a recorded system", () => {
    const assistance = {
      id: 3271, client: "Procon S.R.L.", title: "Asistencia técnica", summary: "Consorcio Torre Delfina",
    };
    expect(catalogOperationsForCase(assistance)).toBeUndefined();
  });
});

describe("software and web scenes reflect the recorded work", () => {
  it("demonstrates administration of riego without adding the SMS module", () => {
    const distribution = {
      id: 3288,
      client: "Cliente Confidencial",
      title: "Software para administración de distribución de agua de riego",
      summary: "",
    };
    const withNotice = {
      ...distribution,
      id: 3547,
      title: "Implementación de un sistema de gestión de riego con módulo SMS",
    };
    const record = catalogOperationsForCase(distribution);
    expect(record?.demo).toBe("irrigation-records");
    expect(JSON.stringify(record)).not.toMatch(/SMS|automatización de válvulas/i);
    expect(catalogOperationsForCase(withNotice)?.demo).toBe("irrigation-notice");
    expect(catalogOperationsForCase({ ...withNotice, title: "Compra de insumos" })).toBeUndefined();
  });

  it("explains an actual recorded traceability scope", () => {
    const record = {
      id: 3064,
      client: "Gobierno de Mendoza",
      title: "Software de trazabilidad para la Secretaría de Ambiente de Mendoza",
      summary: "Desarrollo de software de trazabilidad para la Secretaría de Ambiente del Gobierno de Mendoza",
    };
    const scene = catalogOperationsForCase(record);
    expect(scene?.demo).toBe("environmental-trace");
    expect(scene?.steps.map(([label]) => label)).toEqual(["Registro", "Actualización", "Historial"]);
    expect(catalogOperationsForCase({ ...record, client: "Otro organismo" })).toBeUndefined();
  });

  it("treats hosting and amplification as distinct from application development", () => {
    const sound = {
      id: 3375,
      client: "Procon S.R.L.",
      title: "Desarrollo de software y digitalización de procesos",
      summary: "Sistema de audio para el SUM del edificio Mitre, seis parlantes y un amplificador",
    };
    expect(catalogSceneForCase(sound)?.caseDemo).toBe("pa-speaker");
    expect(catalogOperationsForCase(sound)).toBeUndefined();
    expect(operationsSceneForCase(hosting)?.demo).toBe("web-hosting");
    expect(operationsSceneForService("104")?.demo).toBe("workflow-record");
  });

  it("does not infer an app from mail distribution alone", () => {
    expect(catalogOperationsForCase({
      id: 3627, client: "Municipalidad Guaymallén", title: "Envío de correos Mailing", summary: "",
    })).toBeUndefined();
  });
});

it("illustrates the public services record with a procedures scene", () => {
  const work = {
    id: 3496, client: "Ministerio de Gobierno, Trabajo y Justicia",
    title: "Desarrollo software servicios y trámites para el Gobierno de Mendoza",
    summary: "",
  };
  expect(catalogOperationsForCase(work)?.demo).toBe("citizen-services");
  expect(catalogOperationsForCase(work)?.steps.map(([label]) => label)).toEqual([
    "Servicios", "Selección", "Requisitos",
  ]);
  expect(catalogOperationsForCase({ ...work, title: "Compra de equipos" })).toBeUndefined();
});
