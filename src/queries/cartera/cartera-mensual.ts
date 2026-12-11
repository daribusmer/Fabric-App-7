import type { ManagedQueryFactoryParams } from "@microsoft/fabric-interaction-manager";
import type { VisualizationSpec } from "@microsoft/fabric-visuals";
import type { ColumnMetadataMap } from "@/lib/to-data-table";
import { insertInteractionFilters } from "@/lib/query-factory";
import monthlyQuery from "./cartera-mensual.dax?raw";
import monthlySpecJson from "./cartera-mensual.json";

export const connection = "casafacil";

export const columnMetadata: ColumnMetadataMap = {
    "DimCalendario[Inicio Mes]": { name: "Mes", displayName: "Mes", format: "MMM yyyy", semanticType: "Date" },
    "[Casos asignados]": { name: "CasosAsignados", displayName: "Casos asignados", format: "#,0" },
    "[% recuperado]": { name: "PorcentajeRecuperado", displayName: "% recuperado", format: "0.00%" },
};

export const vegaLiteSpec: VisualizationSpec = monthlySpecJson as VisualizationSpec;

export function carteraMensual(
    { interactionFilters = [] }: ManagedQueryFactoryParams = {},
) {
    return {
        connection,
        query: insertInteractionFilters(
            monthlyQuery,
            interactionFilters,
            "/*__FILTER_ARGUMENTS__*/",
            "beforeMeasures",
        ),
        columnMetadata,
        vegaLiteSpec,
    };
}
