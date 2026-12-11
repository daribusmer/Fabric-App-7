import type { ManagedQueryFactoryParams } from "@microsoft/fabric-interaction-manager";
import type { VisualizationSpec } from "@microsoft/fabric-visuals";
import type { ColumnMetadataMap } from "@/lib/to-data-table";
import { insertInteractionFilters } from "@/lib/query-factory";
import productQuery from "./cartera-producto.dax?raw";
import productSpecJson from "./cartera-producto.json";

export const connection = "casafacil";

export const columnMetadata: ColumnMetadataMap = {
    "DimProducto[Producto]": { name: "Producto", displayName: "Producto" },
    "DimProducto[Orden Producto]": { name: "OrdenProducto", displayName: "Orden" },
    "[Casos asignados]": { name: "CasosAsignados", displayName: "Casos asignados", format: "#,0" },
    "[% recuperado]": { name: "PorcentajeRecuperado", displayName: "% recuperado", format: "0.00%" },
};

export const vegaLiteSpec: VisualizationSpec = productSpecJson as VisualizationSpec;

export function carteraProducto(
    { interactionFilters = [] }: ManagedQueryFactoryParams = {},
) {
    return {
        connection,
        query: insertInteractionFilters(
            productQuery,
            interactionFilters,
            "/*__FILTER_ARGUMENTS__*/",
            "beforeMeasures",
        ),
        columnMetadata,
        vegaLiteSpec,
    };
}
