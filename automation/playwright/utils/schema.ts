import Ajv from 'ajv';
import booking from '../schemas/booking.schema.json';
import bookingCreated from '../schemas/booking-created.schema.json';
import bookingIds from '../schemas/booking-ids.schema.json';

const ajv = new Ajv({ allErrors: true, schemas: [booking, bookingCreated, bookingIds] });

export type SchemaId = 'booking' | 'booking-created' | 'booking-ids';

/** Returns a list of readable schema errors; empty when the body matches. */
export function schemaErrors(id: SchemaId, body: unknown): string[] {
  const validate = ajv.getSchema(id);
  if (!validate) throw new Error(`Unknown schema ${id}`);
  return validate(body) ? [] : (validate.errors ?? []).map((e) => `${e.instancePath || '/'} ${e.message}`);
}
