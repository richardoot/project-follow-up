export interface User {
	id: string
	name: string
	email: string
	createdAt: Date
}

export type UserCreationData = Omit<User, 'id' | 'createdAt'>

export const createUser = (data: UserCreationData): User => {
	return {
		...data,
		id: crypto.randomUUID(),
		createdAt: new Date(),
	}
}

export const validateEmail = (email: string): boolean => {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	return emailRegex.test(email)
}
