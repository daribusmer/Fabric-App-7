import { useState } from "react";
import { Moon, Sun, RotateCcw, WalletCards } from "lucide-react";
import { KpiCard, VegaVisual } from "@microsoft/fabric-visuals";
import type { DataTable } from "@microsoft/fabric-visuals-core";
import { InteractionManager } from "@microsoft/fabric-interaction-manager";
import {
    InteractionManagerProvider,
    useInteractionManager,
    useManagedInteractionSource,
} from "@microsoft/fabric-interaction-manager/react";
import { useQueryFactoryTarget } from "@/hooks/use-query-factory-target";
import { useThemeContext } from "@/hooks/theme.context";
import { carteraKpis } from "@/queries/cartera/cartera-kpis";
import { carteraMensual, vegaLiteSpec as monthlySpec } from "@/queries/cartera/cartera-mensual";
import { carteraProducto, vegaLiteSpec as productSpec } from "@/queries/cartera/cartera-producto";

function getMetric(table: DataTable, columnName: string) {
    const columnIndex = table.columns.findIndex((column) => column.name === columnName);
    if (columnIndex < 0) return { value: null, format: undefined };
    const rawValue = table.rows[0]?.[columnIndex] ?? null;
    const value = typeof rawValue === "string" || typeof rawValue === "number" ? rawValue : null;
    return {
        value,
        format: table.columns[columnIndex].format,
    };
}

function StatusNotice({ message, stale = false }: { message: string; stale?: boolean }) {
    return (
        <div
            role="alert"
            className="rounded-lg border border-destructive bg-destructive/10 px-3 py-2 text-200 text-destructive"
        >
            {stale ? "Datos retenidos desactualizados: " : ""}
            {message}
        </div>
    );
}

function Dashboard() {
    const { isDark, toggleTheme, theme } = useThemeContext();
    const manager = useInteractionManager();
    const productSource = useManagedInteractionSource("productChart");
    const kpis = useQueryFactoryTarget("kpis", carteraKpis, {});
    const monthly = useQueryFactoryTarget("monthlyChart", carteraMensual, {});

    const kpiData = "data" in kpis ? kpis.data : undefined;
    const assigned = kpiData ? getMetric(kpiData, "CasosAsignados") : { value: null, format: "#,0" };
    const recovered = kpiData ? getMetric(kpiData, "CasosRecuperados") : { value: null, format: "#,0" };
    const recovery = kpiData ? getMetric(kpiData, "PorcentajeRecuperado") : { value: null, format: "0.00%" };
    const balance = kpiData ? getMetric(kpiData, "SaldoAsignado") : { value: null, format: "$#,0" };

    return (
        <main className="min-h-full bg-background text-foreground">
            <div className="mx-auto flex min-h-full max-w-[1440px] flex-col gap-6 px-4 py-5 md:px-8 md:py-8">
                <header className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-brand text-on-brand shadow-container-2">
                            <WalletCards className="icon-size-400" aria-hidden="true" />
                        </div>
                        <div>
                            <p className="text-200 font-semibold uppercase tracking-[0.16em] text-brand-foreground">
                                CasaFacil
                            </p>
                            <h1 className="font-page-title text-page-title text-emphasis-foreground">
                                Reporte de cartera
                            </h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => manager.clearAll()}
                            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-300 font-medium shadow-container-2 transition-colors hover:bg-accent"
                        >
                            <RotateCcw className="icon-size-200" aria-hidden="true" />
                            Limpiar
                        </button>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={isDark ? "Activar tema claro" : "Activar tema oscuro"}
                            className="flex size-10 items-center justify-center rounded-lg border border-border bg-card shadow-container-2 transition-colors hover:bg-accent"
                        >
                            {isDark ? <Sun className="icon-size-200" /> : <Moon className="icon-size-200" />}
                        </button>
                    </div>
                </header>

                {(kpis.status === "error" || kpis.status === "refresh-error") && (
                    <StatusNotice
                        stale={kpis.status === "refresh-error"}
                        message={kpis.error?.message ?? "No fue posible cargar los indicadores."}
                    />
                )}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <KpiCard
                        header={{ title: "Casos asignados" }}
                        theme={theme}
                        callout={{ metric: { value: assigned.value, format: assigned.format } }}
                    />
                    <KpiCard
                        header={{ title: "Casos recuperados" }}
                        theme={theme}
                        callout={{ metric: { value: recovered.value, format: recovered.format } }}
                    />
                    <KpiCard
                        header={{ title: "Recuperación" }}
                        theme={theme}
                        callout={{ metric: { value: recovery.value, format: recovery.format } }}
                    />
                    <KpiCard
                        header={{ title: "Saldo asignado" }}
                        theme={theme}
                        callout={{ metric: { value: balance.value, format: balance.format } }}
                    />
                </section>

                <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
                    <div className="min-h-[380px]">
                        {monthly.status === "error" ? (
                            <StatusNotice message={monthly.error?.message ?? "No fue posible cargar la evolución mensual."} />
                        ) : "data" in monthly && monthly.data ? (
                            <div className="relative h-[380px]">
                                {monthly.status === "refresh-error" && (
                                    <div className="absolute left-3 top-3 z-10 max-w-[320px]">
                                        <StatusNotice stale message={monthly.error?.message ?? "La actualización fue rechazada."} />
                                    </div>
                                )}
                                <VegaVisual
                                    spec={monthlySpec}
                                    data={monthly.data}
                                    theme={theme}
                                    header={{ title: "Evolución mensual", subtitle: "Porcentaje recuperado al cierre" }}
                                    style={{ height: "100%" }}
                                />
                            </div>
                        ) : (
                            <div className="flex h-[380px] items-center justify-center rounded-xl border border-border bg-card text-300 text-muted-foreground">
                                Cargando evolución mensual...
                            </div>
                        )}
                    </div>
                    <ProductChart theme={theme} source={productSource} />
                </section>
            </div>
        </main>
    );
}

function ProductChart({
    theme,
    source,
}: {
    theme: ReturnType<typeof useThemeContext>["theme"];
    source: ReturnType<typeof useManagedInteractionSource>;
}) {
    const result = useQueryFactoryTarget("productChart", carteraProducto, {});

    if (result.status === "error") {
        return (
            <StatusNotice message={result.error?.message ?? "No fue posible cargar el ranking por producto."} />
        );
    }

    const resultData = "data" in result ? result.data : undefined;

    if (!resultData) {
        return (
            <div className="flex h-[380px] items-center justify-center rounded-xl border border-border bg-card text-300 text-muted-foreground">
                Cargando cartera por producto...
            </div>
        );
    }

    return (
        <div className="relative h-[380px]">
            {result.status === "refresh-error" && (
                <div className="absolute left-3 top-3 z-10 max-w-[320px]">
                    <StatusNotice stale message={result.error?.message ?? "La actualización fue rechazada."} />
                </div>
            )}
            <VegaVisual
                spec={productSpec}
                data={resultData}
                theme={theme}
                header={{ title: "Casos por producto", subtitle: "Seleccione un producto para filtrar el reporte" }}
                style={{ height: "100%" }}
                selections={source.selections}
                selectableFields={source.selectableFields}
                onInteraction={source.onInteraction}
            />
        </div>
    );
}

function App() {
    const [manager] = useState(() => new InteractionManager({
        semanticModelId: "casafacil",
        fields: {
            Producto: { table: "DimProducto", column: "PRODUCTO", dataType: "string" },
        },
        components: {
            productChart: {
                kind: "visual",
                selectableFields: ["Producto"],
                canFilter: false,
                canHighlight: false,
            },
            monthlyChart: {
                kind: "visual",
                selectableFields: [],
                canFilter: true,
                canHighlight: false,
            },
            kpis: {
                kind: "custom",
                selectableFields: [],
                sourceEffect: "filter",
                canFilter: true,
                canHighlight: false,
            },
        },
        rules: [
            { sourceId: "productChart", targetId: "monthlyChart", targetEffect: "filter" },
            { sourceId: "productChart", targetId: "kpis", targetEffect: "filter" },
        ],
    }));

    return (
        <InteractionManagerProvider manager={manager}>
            <Dashboard />
        </InteractionManagerProvider>
    );
}

export default App;
