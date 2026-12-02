import { readFile, readdir } from "node:fs/promises";
import { join } from 'node:path';

async function findFileByName(rootDir: string, targetFileName: string): Promise<string[]> {
  const entries = await readdir(rootDir, { withFileTypes: true, recursive: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name === targetFileName)
    .map((entry) => join(entry.parentPath, entry.name));
}

async function returnFileContent(name: string): Promise<string> {

  const filePath = await findFileByName("../../../Day_01", name);
  const fileContent = await readFile(filePath.toString(), "utf-8");

  // console.log(fileContent);
  return fileContent;
}

function splitOctet(fileContent: string) : string[] {
  return fileContent.split(" ");
}



function convertToDecimal(input: string[]) : number[] {
  return input.map((element) => parseInt(element, 2));
}

function converToChar(input: number[]) : string[] {
  return input.map((element) => String.fromCharCode(element));
}

console.log(
  converToChar(
    convertToDecimal(
      splitOctet(
        await returnFileContent("message")
      )
    )
  )
);

// const charCode = parseInt("01000001", 2); // 65
// const char = String.fromCharCode(charCode); // "A"



