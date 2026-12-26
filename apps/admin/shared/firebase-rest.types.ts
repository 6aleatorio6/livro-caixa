// Os formatos da API REST do Firestore que os scripts usam: só os campos lidos ou gravados.

/** Um valor no formato da API REST: só uma das chaves vem preenchida. */
export type Value = {
  stringValue?: string;
  booleanValue?: boolean;
  /** Inteiro de 64 bits, que a API manda como texto. */
  integerValue?: string;
  doubleValue?: number;
  mapValue?: { fields: Fields };
};

export type Fields = Record<string, Value>;

export type FirestoreDocument = { name: string; fields?: Fields; createTime: string; updateTime: string };

export type Write =
  | { update: { name: string; fields: Fields }; updateMask?: { fieldPaths: string[] } }
  | { delete: string }
  | { transform: { document: string } };
