import { BaseRepository } from "./BaseRepository.js";

class StudentDocumentRepository extends BaseRepository {
    constructor() {
        super("student_documents");
        this.sensitiveFields = ["dataUrl"]; // বড় ফাইলের ডেটা ইতিহাসে কপি হবে না
    }
}

export const studentDocumentRepository = new StudentDocumentRepository();
