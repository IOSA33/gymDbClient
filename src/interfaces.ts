import type * as z from "zod";
import { type IChangeValue, type INewActivity } from "./schema/validationSchemas";

export interface ChangeSetting {
    id: number;
    change: string;
    currentValue: string;
    execute: string;
}

export type FormInput = z.input<typeof IChangeValue>;
export type FormOutput = z.output<typeof IChangeValue>;
export type FormInputNewActivity = z.input<typeof INewActivity>;
export type FormOutputNewActivity = z.output<typeof INewActivity>;

export interface IInfoLogs {
    id?: number;
    name: string;
    goal: number;
    done: number;
    order_id: number;
};

export interface IDefaultData {
    id: number;
    height: number;
    weight: number;
};

export interface IUserExercises {
    id: number;
    name: string;
};

export interface IUserWorkout {
    id: number;
    exercise_id: number;
    reps_or_value: number;
    created_at: string;
};

export interface IUserInfoGoals {
    id: number;
    exercise_id: number;
    goal: number;
};

export interface IDays {
    id?: number;
    day: string;
}

export interface IDaysExercises {
    exercise_name: string;
    info: IDaysActivity[];
}

export interface IDaysActivity {
    id: number;
    done: number;
    day: string;
}

interface IActivity {
    day: string;
    doneByDay: number;
}

export interface IUserExerciseNameActivity {
    name: string;
    activity: IActivity[];
}
