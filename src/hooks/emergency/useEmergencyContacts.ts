import { useEffect, useState } from "react";
import { ContactResultMessages, contactLimitMessage } from "../../enums/common/messages";
import { validateContactInput } from "../../lib/emergency/contactValidation";
import { notify } from "../../lib/common/notify";
import {
  addContact,
  loadContacts,
  MAX_CONTACTS,
  removeContact,
  type EmergencyContact,
} from "../../lib/common/storage";
import { AddContactResult, RemoveContactResult } from "../../enums/common/store";

export interface EmergencyContactsScreenState {
  contacts: EmergencyContact[];
  isAddFormOpen: boolean;
  name: string;
  phone: string;
  changeName: (value: string) => void;
  changePhone: (value: string) => void;
  openAddForm: () => void;
  cancelAddForm: () => void;
  submitContact: () => Promise<void>;
  removeContactById: (contact: EmergencyContact) => Promise<void>;
}

export function useEmergencyContacts(): EmergencyContactsScreenState {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isAddFormOpen, setAddFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    let active: boolean = true;
    void loadContacts().then((loaded) => {
      if (active) {
        setContacts(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const changeName = (value: string): void => {
    setName(value);
  };

  const changePhone = (value: string): void => {
    setPhone(value);
  };

  const openAddForm = (): void => {
    setAddFormOpen(true);
  };

  const resetForm = (): void => {
    setName("");
    setPhone("");
    setAddFormOpen(false);
  };

  const submitContact = async (): Promise<void> => {
    const valid = validateContactInput(name, phone);
    if (!valid.ok) {
      notify.info(valid.error);
      return;
    }
    const result = await addContact(valid.name, valid.phone);
    if (result.result === AddContactResult.LIMIT_EXCEEDED) {
      notify.info(contactLimitMessage(MAX_CONTACTS));
      return;
    }
    setContacts(result.contacts);
    if (result.result === AddContactResult.ADDED_NOT_PERSISTED) {
      notify.info(ContactResultMessages.ADD_NOT_PERSISTED);
    }
    resetForm();
  };

  const removeContactById = async (contact: EmergencyContact): Promise<void> => {
    const result = await removeContact(contact.id);
    setContacts(result.contacts);
    if (result.result === RemoveContactResult.REMOVED_NOT_PERSISTED) {
      notify.info(ContactResultMessages.REMOVE_NOT_PERSISTED);
    }
  };

  return {
    contacts,
    isAddFormOpen,
    name,
    phone,
    changeName,
    changePhone,
    openAddForm,
    cancelAddForm: resetForm,
    submitContact,
    removeContactById,
  };
}
