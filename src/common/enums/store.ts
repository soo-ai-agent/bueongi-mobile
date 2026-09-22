export enum SavePlaceResult {
  SAVED = "SAVED",
  SAVED_NOT_PERSISTED = "SAVED_NOT_PERSISTED",
}

export enum AddContactResult {
  ADDED = "ADDED",
  ADDED_NOT_PERSISTED = "ADDED_NOT_PERSISTED",
  LIMIT_EXCEEDED = "LIMIT_EXCEEDED",
}

export enum RemoveContactResult {
  REMOVED = "REMOVED",
  REMOVED_NOT_PERSISTED = "REMOVED_NOT_PERSISTED",
}

export enum PersistResult {
  PERSISTED = "PERSISTED",
  NOT_PERSISTED = "NOT_PERSISTED",
}
