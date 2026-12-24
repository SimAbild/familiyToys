/* En fejl, som afsenderen må få at vide. Alle andre fejl bliver til en almindelig besked uden detaljer. */
export class Afvist extends Error {
  constructor(
    public status: number,
    besked: string,
  ) {
    super(besked);
  }
}
