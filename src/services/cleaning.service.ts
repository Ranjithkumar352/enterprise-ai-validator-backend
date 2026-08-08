import { ValidationIssue } from "../validation/types";

export interface CleaningOptions {
    removeDuplicates?: boolean;
    replaceMissing?: boolean;
    deleteInvalidRecords?: boolean;
    standardizeCategories?: boolean;
    normalizeData?: boolean;
}

export interface CleaningResult {
    originalRows: number;
    cleanedRows: number;
    removedRows: number;
    cleanedData: any[];
    summary: {
        duplicatesRemoved: number;
        missingValuesReplaced: number;
        invalidRecordsRemoved: number;
        categoriesStandardized: number;
        normalizedColumns: string[];
    };
}

function isEmpty(value: any): boolean {
    return (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
    );
}

function isNumeric(value: any): boolean {
    if (isEmpty(value)) {
        return false;
    }

    return !Number.isNaN(Number(value));
}

function normalizeText(value: any): any {
    if (typeof value !== "string") {
        return value;
    }

    return value.trim();
}

function getMode(values: string[]): string | null {
    if (!values.length) {
        return null;
    }

    const counts: Record<string, number> = {};

    for (const value of values) {
        const normalized = value.trim().toLowerCase();

        counts[normalized] =
            (counts[normalized] || 0) + 1;
    }

    return Object.entries(counts).sort(
        (a, b) => b[1] - a[1]
    )[0]?.[0] || null;
}

function standardizeCategory(
    value: any,
    categories: string[]
): string {
    if (isEmpty(value)) {
        return value;
    }

    const text = String(value).trim();

    const match = categories.find(
        (category) =>
            category.toLowerCase() ===
            text.toLowerCase()
    );

    return match || text;
}

export function cleanDataset(
    rows: any[],
    issues: ValidationIssue[],
    options: CleaningOptions
): CleaningResult {
    let data = rows.map((row) => ({
        ...row,
    }));

    const originalRows = data.length;

    let duplicatesRemoved = 0;
    let missingValuesReplaced = 0;
    let invalidRecordsRemoved = 0;
    let categoriesStandardized = 0;

    // ==========================================
    // 1. Remove Duplicate Rows
    // ==========================================

    if (options.removeDuplicates) {
        const seen = new Set<string>();

        data = data.filter((row) => {
            const key = JSON.stringify(row);

            if (seen.has(key)) {
                duplicatesRemoved++;
                return false;
            }

            seen.add(key);

            return true;
        });
    }

    // ==========================================
    // 2. Delete Invalid Records
    // ==========================================

    if (options.deleteInvalidRecords) {
        const invalidRows = new Set<number>();

        for (const issue of issues) {
            if (
                issue.row !== undefined &&
                issue.row > 0
            ) {
                invalidRows.add(issue.row);
            }
        }

        const originalData = data;

        data = originalData.filter(
            (_, index) =>
                !invalidRows.has(index + 1)
        );

        invalidRecordsRemoved =
            originalData.length - data.length;
    }

    // ==========================================
    // 3. Replace Missing Values
    // ==========================================

    if (options.replaceMissing && data.length > 0) {
        const columns = Object.keys(data[0]);

        for (const column of columns) {
            const values = data
                .map((row) => row[column])
                .filter((value) => !isEmpty(value));

            if (!values.length) {
                continue;
            }

            const numericValues = values
                .filter((value) => isNumeric(value))
                .map((value) => Number(value));

            let replacement: any = "";

            if (
                numericValues.length ===
                values.length
            ) {
                const sum = numericValues.reduce(
                    (total, value) =>
                        total + value,
                    0
                );

                replacement = Number(
                    (
                        sum / numericValues.length
                    ).toFixed(2)
                );
            } else {
                const mode = getMode(
                    values.map((value) =>
                        String(value)
                    )
                );

                replacement = mode || "Unknown";
            }

            data = data.map((row) => {
                if (isEmpty(row[column])) {
                    missingValuesReplaced++;

                    return {
                        ...row,
                        [column]: replacement,
                    };
                }

                return row;
            });
        }
    }

    // ==========================================
    // 4. Standardize Categories
    // ==========================================

    if (
        options.standardizeCategories &&
        data.length > 0
    ) {
        const columns = Object.keys(data[0]);

        for (const column of columns) {
            const values = data
                .map((row) => row[column])
                .filter(
                    (value) =>
                        !isEmpty(value) &&
                        !isNumeric(value)
                )
                .map((value) =>
                    String(value).trim()
                );

            if (!values.length) {
                continue;
            }

            const uniqueCategories =
                Array.from(new Set(values));

            data = data.map((row) => {
                const oldValue = row[column];

                if (isEmpty(oldValue)) {
                    return row;
                }

                const newValue =
                    standardizeCategory(
                        oldValue,
                        uniqueCategories
                    );

                if (
                    String(oldValue) !==
                    String(newValue)
                ) {
                    categoriesStandardized++;
                }

                return {
                    ...row,
                    [column]: newValue,
                };
            });
        }
    }

    // ==========================================
    // 5. Normalize Numeric Data
    // ==========================================

    const normalizedColumns: string[] = [];

    if (
        options.normalizeData &&
        data.length > 0
    ) {
        const columns = Object.keys(data[0]);

        for (const column of columns) {
            const numericValues = data
                .map((row) => row[column])
                .filter((value) =>
                    isNumeric(value)
                )
                .map((value) => Number(value));

            if (
                numericValues.length !==
                data.length ||
                numericValues.length < 2
            ) {
                continue;
            }

            const min = Math.min(
                ...numericValues
            );

            const max = Math.max(
                ...numericValues
            );

            if (min === max) {
                continue;
            }

            data = data.map((row) => {
                const value = Number(
                    row[column]
                );

                const normalized =
                    (value - min) /
                    (max - min);

                return {
                    ...row,
                    [`${column}_Normalized`]:
                        Number(
                            normalized.toFixed(4)
                        ),
                };
            });

            normalizedColumns.push(
                `${column}_Normalized`
            );
        }
    }

    return {
        originalRows,
        cleanedRows: data.length,
        removedRows:
            originalRows - data.length,
        cleanedData: data,
        summary: {
            duplicatesRemoved,
            missingValuesReplaced,
            invalidRecordsRemoved,
            categoriesStandardized,
            normalizedColumns,
        },
    };
}