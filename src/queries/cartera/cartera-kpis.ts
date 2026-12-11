import type { ManagedQueryFactoryParams } from "@microsoft/fabric-interaction-manager";
import type { ColumnMetadataMap } from "@/lib/to-data-table";
import { insertInteractionFilters } from "@/lib/query-factory";
import kpisQuery from "./cartera-kpis.dax?raw";

export const connection = "casafacil";

export const columnMetadata: ColumnMetadataMap = {
    "[Fecha]": { name: "Fecha", displayName: "Fecha", format: "MMM d, yyyy" },
    "[Casos asignados]": { name: "CasosAsignados", displayName: "Casos asignados", format: "#,0" },
    "[Casos recuperados]": { name: "CasosRecuperados", displayName: "Casos recuperados", format: "#,0" },
    "[% recuperado]": { name: "PorcentajeRecuperado", displayName: "% recuperado", format: "0.00%" },
    "[Saldo asignado]": { name: "SaldoAsignado", displayName: "Saldo asignado", format: "$#,0" },
};

export function carteraKpis(
    { interactionFilters = [] }: ManagedQueryFactoryParams = {},
) {
    return {
        connection,
        query: insertInteractionFilters(
            kpisQuery,
            interactionFilters,
            "/*__FILTER_ARGUMENTS__*/",
            "afterTable",
        ),
        columnMetadata,
    };
}
