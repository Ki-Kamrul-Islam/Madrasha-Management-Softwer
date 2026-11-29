import { BaseRepository } from "./BaseRepository.js";

class EmployeeDocumentRepository extends BaseRepository {
    constructor() {
        super("employee_documents");
        this.sensitiveFields = ["dataUrl"];
    }
}

export const employeeDocumentRepository = new EmployeeDocumentRepository();
