import { Model, Schema, model, models } from "mongoose";

export function defineModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (models[name] as Model<T>) ?? model<T>(name, schema);
}
