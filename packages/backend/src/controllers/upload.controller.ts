import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import { User } from '../models/User.model';


export class UploadController {
    /**
     * POST /api/upload/profile-picture
     * Upload and update user profile picture
     */
    static uploadProfilePicture = asyncHandler(async (req: Request, res: Response) => {
        if (!req.file) {
            throw new ApiError(400, 'Please upload an image file');
        }

        const userId = (req as any).user._id;
        const user = await User.findById(userId);

        if (!user) {
            throw new ApiError(404, 'User not found');
        }

        // Generate public URL
        // In dev, we serve from /uploads
        const publicUrl = `/uploads/profiles/${req.file.filename}`;

        // Update user record
        user.profilePicture = publicUrl;
        await user.save();

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Profile picture uploaded successfully',
            data: {
                url: publicUrl,
                filename: req.file.filename
            },
            timestamp: new Date().toISOString()
        });
    });
}
