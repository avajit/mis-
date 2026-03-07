import { User } from '../models/User.model';
import { UserRole } from '../types';

/**
 * Bootstraps the database with a default Principal account if no users exist.
 */
export const bootstrap = async (): Promise<void> => {
    try {
        const userCount = await User.countDocuments();

        if (userCount === 0) {
            console.log('🌱 No users found in database. Bootstrapping default Principal...');

            // Note: We use User.create instead of insertOne so the password hashing middleware in User.model.ts runs.
            await User.create({
                email: 'principal@school.com',
                password: 'password123', // This will be hashed by the pre-save hook
                role: UserRole.PRINCIPAL,
                phone: '9876543210',
                isActive: true,
            });

            console.log('✅ Default Principal account created:');
            console.log('   Email: principal@school.com');
            console.log('   Password: password123');
            console.log('   Please change this password after your first login.\n');
        }
    } catch (error) {
        console.error('❌ Bootstrap failed:', error);
    }
};

export default bootstrap;
