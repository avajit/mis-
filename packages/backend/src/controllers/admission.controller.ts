import { Request, Response } from 'express';
import { AdmissionService } from '../services/admission.service';
import { AdmissionStatus } from '../models/Admission.model';

export class AdmissionController {
    static async createApplication(req: Request, res: Response) {
        const admission = await AdmissionService.createApplication(req.body);
        res.status(201).json({ success: true, data: admission });
    }

    static async getApplications(req: Request, res: Response) {
        const applications = await AdmissionService.getApplications(req.query);
        res.status(200).json({ success: true, data: applications });
    }

    static async updateStatus(req: Request, res: Response) {
        const { id } = req.params;
        const { status, remarks } = req.body;
        const admission = await AdmissionService.updateStatus(id, status as AdmissionStatus, remarks);
        res.status(200).json({ success: true, data: admission });
    }
}
