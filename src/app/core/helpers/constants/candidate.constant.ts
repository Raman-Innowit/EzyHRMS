export interface CandidatePasswod {
  candidateId: string;
  newPassword: string;
}

export interface CandidateRecord {
  candidateId: string;
  salutation: string;
  firstName: string;
  middleName: string;
  lastName: string;
  shortName: string;
  spouseName: string;
  fatherName: string;
  motherName: string;
  age?: number;
  dateOfBirth: string;
  sex: string;
  maritalStatus: string;
  email: string;
  fileData?: string;
  candidateStatus?: string;
  locaionName?: string;
  locationId?: string;
  createdDate?: string;
  code?: string;
  candidateReferenceNumber?: string;
  mobile: string;
  bankAccountNumber: string;
  bankAccountNo?: string;
  bankIFSCCode?: string;
  bankName: string;
  bankIfscCode: string;
  panCardNumber: string;
  adharCardNumber: string;
  presentAddress: Address;
  permanentAddress: Address;
}

export interface Address {
  resNo: string;
  resName: string;
  street: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
}

export interface SaveDocument {
  documents: Document[];
  candidateId: string;
  documentId: string;
  remarks: string;
}

export interface Document {
  documentType: number;
  documentFile: string;
}

export interface DocumentItem {
  key: string;
  label: string;
  category: string;
}
