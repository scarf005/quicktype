import {
    InputData,
    jsonInputForTargetLanguage,
    quicktype,
} from "quicktype-core";
import { describe, expect, test } from "vitest";

const sample = JSON.stringify({
    arrays: [1, "x"],
    nested: [[1]],
    objects: [{ id: 1 }],
});

async function render(arrayType?: "array" | "generic"): Promise<string> {
    const jsonInput = jsonInputForTargetLanguage("typescript");
    await jsonInput.addSource({ name: "TopLevel", samples: [sample] });
    const inputData = new InputData();
    inputData.addInput(jsonInput);

    const result = await quicktype({
        inputData,
        lang: "typescript",
        rendererOptions: {
            "just-types": true,
            ...(arrayType === undefined ? {} : { "array-type": arrayType }),
        },
    });
    return result.lines.join("\n");
}

describe("TypeScript array-type option", () => {
    test("uses [] syntax by default", async () => {
        const output = await render();

        expect(output).toMatch(/arrays:\s+\(number \| string\)\[\];/);
        expect(output).toMatch(/nested:\s+number\[\]\[\];/);
        expect(output).toMatch(/objects:\s+Object\[\];/);
    });

    test("uses Array<T> syntax when requested", async () => {
        const output = await render("generic");

        expect(output).toMatch(/arrays:\s+Array<number \| string>;/);
        expect(output).toMatch(/nested:\s+Array<Array<number>>;/);
        expect(output).toMatch(/objects:\s+Array<Object>;/);
    });
});
