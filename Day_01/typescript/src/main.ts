import { readFile, readdir } from "node:fs/promises";
import { join } from 'node:path';

async function findFileByName(rootDir: string, targetFileName: string): Promise<string[]> {
  const entries = await readdir(rootDir, { withFileTypes: true, recursive: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name === targetFileName)
    .map((entry) => join(entry.parentPath, entry.name));
}

async function returnFileContent(name: string): Promise<string> {

  const matches = await findFileByName("../../../Day_01", name);
  if(matches.length === 0) throw new Error(`Fichier "${name}" introuvable dans le dossier Day_01`);
 
  return readFile(matches[0], "utf-8");
}

function splitOctet(fileContent: string) : string[] {
  return fileContent.trim().split(/\s+/);
}

function convertToDecimal(input: string[]) : number[] {
  return input.map((element) => parseInt(element, 2));
}

function converToText(input: number[]) : string {
  const byteArray = new Uint8Array(input);
  return new TextDecoder("utf-8").decode(byteArray);
}

console.log(
  converToText(
    convertToDecimal(
      splitOctet(
        await returnFileContent("message")
      )
    )
  )
);




