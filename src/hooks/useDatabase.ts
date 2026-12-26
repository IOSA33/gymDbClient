import { useSQLiteContext } from "expo-sqlite";
import { type IDays, type IUserExerciseNameActivity, type IDefaultData, type IInfoLogs, type IUserExercises, type IUserInfoGoals, type IUserWorkout, type IDaysActivity, IDaysExercises } from "../interfaces";
import { useCallback } from "react";

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useDatabase = () => {
    const db = useSQLiteContext();

    const setDefaultData = async (): Promise<void> => {
        await db.withTransactionAsync(async () => {
            await db.execAsync(`
                INSERT OR IGNORE INTO userExercises (name, order_id)
                VALUES 
                ('push-ups', 2),
                ('pull-ups', 3),
                ('Water consumed today', 1),
                ('sit-ups', 4),
                ('Went for a run today', 5);
            `);
            await db.execAsync(`
                INSERT OR IGNORE INTO userExercisesGoals (exercise_id, goal)
                VALUES
                ((SELECT id FROM userExercises WHERE name='push-ups'), 10),
                ((SELECT id FROM userExercises WHERE name='pull-ups'), 15),
                ((SELECT id FROM userExercises WHERE name='Water consumed today'), 2),
                ((SELECT id FROM userExercises WHERE name='sit-ups'), 20),
                ((SELECT id FROM userExercises WHERE name='Went for a run today'), 2);
            `);
        });
    };

    const addDataHeight = async (height: number): Promise<void> => {
        if (height <= 0) throw new Error("Heigth cant be negative.");

        await db.runAsync(
            `INSERT INTO userDefaultStats (id, height) VALUES (1, ?)
            ON CONFLICT(id) DO UPDATE SET height = excluded.height`,
            height,
        );
    };

    const addDataWeight = async (weight: number): Promise<void> => {
        if (weight <= 0) throw new Error("Weight cant be negative.");

        await db.runAsync(`INSERT OR IGNORE INTO userExercises (name, order_id) VALUES (?, (SELECT COALESCE(MAX(order_id), 0) + 1 FROM userExercises))`, ["weight"]);
        await db.runAsync(
            `INSERT INTO userWorkouts (exercise_id, reps_or_value)
            VALUES ((SELECT id FROM userExercises WHERE name = 'weight'), ?)`,
            weight,
        );

        await db.runAsync(
            `INSERT INTO userDefaultStats (id, weight) VALUES (1, ?)
            ON CONFLICT(id) DO UPDATE SET weight = excluded.weight`,
            weight,
        );
    };

    const addDataWeightByDay = async (weight: number, date: Date): Promise<void> => {
        if (weight <= 0) throw new Error("Weight cant be negative.");

        await db.runAsync(`INSERT OR IGNORE INTO userExercises (name, order_id) VALUES (?, (SELECT COALESCE(MAX(order_id), 0) + 1 FROM userExercises))`, ["weight"]);
        const toSqlite = (d: Date): string => {
            return d.toISOString().slice(0, 19).replace("T", " ");
        };
        await db.runAsync(
            `INSERT INTO userWorkouts (exercise_id, reps_or_value, created_at)
            VALUES ((SELECT id FROM userExercises WHERE name = 'weight'), ?, ?)`,
            weight, toSqlite(date)
        );

        await db.runAsync(
            `INSERT INTO userDefaultStats (id, weight) VALUES (1, ?)
            ON CONFLICT(id) DO UPDATE SET weight = excluded.weight`,
            weight,
        );
    };

    const addExercise = async (exercise: string, reps_or_value: number): Promise<void> => {
        if (!exercise || reps_or_value <= 0) throw new Error("Define some exercise or value more than 0.");

        await db.runAsync(`INSERT OR IGNORE INTO userExercises (name) VALUES (?)`, [exercise]);

        await db.runAsync(
            `INSERT INTO userWorkouts (exercise_id, reps_or_value)
            VALUES ((SELECT id FROM userExercises WHERE name = ?), ?)`,
            exercise,
            reps_or_value,
        );
    };

    const addExerciseByDay = async (exercise: string, reps_or_value: number, date: Date): Promise<void> => {
        if (!exercise || reps_or_value <= 0) throw new Error("Define some exercise or value more than 0.");

        await db.runAsync(`INSERT OR IGNORE INTO userExercises (name) VALUES (?)`, [exercise]);

        const toSqlite = (d: Date): string => {
            return d.toISOString().slice(0, 19).replace("T", " ");
        };

        await db.runAsync(
            `INSERT INTO userWorkouts (exercise_id, reps_or_value, created_at)
            VALUES ((SELECT id FROM userExercises WHERE name = ?), ?, ?)`,
            exercise,
            reps_or_value,
            toSqlite(date),
        );
    };

    const addExerciseAndGoal = async (exercise: string, goal: number): Promise<void> => {
        if (!exercise || goal <= 0) throw new Error("Define some exercise or value more than 0.");

        await db.runAsync(`
            INSERT OR IGNORE INTO userExercises (name, order_id)
            VALUES (?, (SELECT COALESCE(MAX(order_id), 0) + 1 FROM userExercises))
        `, exercise);

        await changeGoals(exercise, goal);
    };

    const changeGoals = async (exercise: string, goal: number): Promise<void> => {
        if (!exercise || goal <= 0) throw new Error("Define some exercise or value more than 0.");

        await db.runAsync(
            `INSERT INTO userExercisesGoals (exercise_id, goal) 
            VALUES (
                (SELECT id FROM userExercises WHERE name=(?)), ?)
            ON CONFLICT(exercise_id) DO UPDATE SET goal = excluded.goal`,
            exercise,
            goal,
        );
    };

    const changeExerciseName = async (exercise_id: number, new_name: string): Promise<void> => {
        if (!exercise_id || !new_name) throw new Error("Define some exercise id or name.");

        await db.runAsync(`
            UPDATE userExercises
            SET name = (?)
            WHERE id = (?) 
        `, new_name, exercise_id);
    };

    const updateOrder = async (exercise_id: number, neighbor_id: number, orderNumberExercise: number, orderNumberNeighbor: number): Promise<void> => {
        if (!exercise_id || !neighbor_id || !orderNumberExercise || !orderNumberNeighbor) return;

        await db.withTransactionAsync(async () => {
            await db.runAsync(`
                UPDATE userExercises SET order_id = ? WHERE id = ?
            `, -1, exercise_id);

            await db.runAsync(`
                UPDATE userExercises SET order_id = ? WHERE id = ?
            `, orderNumberExercise, neighbor_id);

            await db.runAsync(`
                UPDATE userExercises SET order_id = ? WHERE id = ?
            `, orderNumberNeighbor, exercise_id);
        })
    }

    const getAllDataDefault = useCallback(async (): Promise<IDefaultData[]> => {
        const allRows = await db.getAllAsync<IDefaultData>("SELECT * FROM userDefaultStats");
        return allRows;
    }, [db]);

    const getAllWorkouts = useCallback(async (): Promise<IUserWorkout[]> => {
        const allRows = await db.getAllAsync<IUserWorkout>("SELECT * FROM userWorkouts");
        return allRows;
    }, [db]);

    const getAllExercises = useCallback(async (): Promise<IUserExercises[]> => {
        const allRows = await db.getAllAsync<IUserExercises>("SELECT * FROM userExercises");
        return allRows;
    }, [db]);

    const getALLExercisesByNameGoalDone = useCallback(async (): Promise<IInfoLogs[]> => {
        const allRows = await db.getAllAsync<IInfoLogs>(`
            SELECT userExercises.id, userExercises.name, g.goal, COALESCE(w.done, 0) AS done, userExercises.order_id
            FROM userExercises
            JOIN userExercisesGoals g ON g.exercise_id = userExercises.id
            LEFT JOIN (
                SELECT exercise_id, SUM(reps_or_value) AS done
                FROM userWorkouts
                WHERE date(created_at, 'localtime') = date('now', 'localtime')
                GROUP BY exercise_id
            ) w ON w.exercise_id = userExercises.id
            ORDER BY userExercises.order_id ASC
        `);
        return allRows;
    }, [db]);

    const getOneExerciseByNameGoalDone = useCallback(async (id: number): Promise<IInfoLogs[]> => {
        const allRows = await db.getAllAsync<IInfoLogs>(`
            SELECT userExercises.id, userExercises.name, g.goal, COALESCE(w.done, 0) AS done, userExercises.order_id
            FROM userExercises
            JOIN userExercisesGoals g ON g.exercise_id = userExercises.id
            LEFT JOIN (
                SELECT exercise_id, SUM(reps_or_value) AS done
                FROM userWorkouts
                WHERE date(created_at, 'localtime') = date('now', 'localtime')
                GROUP BY exercise_id
            ) w ON w.exercise_id = userExercises.id
            WHERE userExercises.id = ?
        `, id);

        return allRows;
    }, [db]);

    const getAllExercisesByNameActivity = useCallback(async (): Promise<IUserExerciseNameActivity[]> => {
        const allRows = await db.getAllAsync<{
            name: string;
            day: string;
            doneByDay: number;
        }>(`
            SELECT  userExercises.name AS name,
                    date(userWorkouts.created_at, 'localtime') AS day,
                    COALESCE(SUM(userWorkouts.reps_or_value), 0) AS doneByDay
            FROM userExercises
            LEFT JOIN userWorkouts  ON userWorkouts.exercise_id = userExercises.id
            GROUP BY userExercises.id, date(userWorkouts.created_at, 'localtime')
            ORDER BY userExercises.name, userWorkouts.created_at
        `);

        const result: IUserExerciseNameActivity[] = [];

        for (const row of allRows) {
            let exercise = result.find(e => e.name === row.name);
            if (!exercise) {
                exercise = { name: row.name, activity: [] };
                result.push(exercise);
            }
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            if (row.day !== null) {
                exercise.activity.push({ day: row.day, doneByDay: row.doneByDay });
            }
        }

        return result;
    }, [db]);

    const getOneExercisesByIdActivity = useCallback(async (id: number): Promise<IUserExerciseNameActivity[]> => {
        const allRows = await db.getAllAsync<{ name: string; day: string; doneByDay: number }>(`
            SELECT  userExercises.name AS name,
                    date(userWorkouts.created_at, 'localtime') AS day,
                    COALESCE(SUM(userWorkouts.reps_or_value), 0) AS doneByDay
            FROM userExercises
            LEFT JOIN userWorkouts  ON userWorkouts.exercise_id = userExercises.id
            WHERE userExercises.id = ?
            GROUP BY userExercises.id, date(userWorkouts.created_at, 'localtime')
            ORDER BY userExercises.name, userWorkouts.created_at
        `, id);

        const result: IUserExerciseNameActivity[] = [];

        for (const row of allRows) {
            let exercise = result.find(e => e.name === row.name);
            if (!exercise) {
                exercise = { name: row.name, activity: [] };
                result.push(exercise);
            }
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            if (row.day !== null) {
                exercise.activity.push({ day: row.day, doneByDay: row.doneByDay });
            }
        }

        return result;
    }, [db]);

    const getOneExercisesByNameActivity = useCallback(async (name: string): Promise<IUserExerciseNameActivity[]> => {
        const allRows = await db.getAllAsync<{ name: string; day: string; doneByDay: number }>(`
            SELECT  userExercises.name AS name,
                    date(userWorkouts.created_at, 'localtime') AS day,
                    COALESCE(SUM(userWorkouts.reps_or_value), 0) AS doneByDay
            FROM userExercises
            LEFT JOIN userWorkouts  ON userWorkouts.exercise_id = userExercises.id
            WHERE userExercises.name = ?
            GROUP BY userExercises.id, date(userWorkouts.created_at, 'localtime')
            ORDER BY userExercises.name, userWorkouts.created_at
        `, name);

        const result: IUserExerciseNameActivity[] = [];

        for (const row of allRows) {
            let exercise = result.find(e => e.name === row.name);
            if (!exercise) {
                exercise = { name: row.name, activity: [] };
                result.push(exercise);
            }
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            if (row.day !== null) {
                exercise.activity.push({ day: row.day, doneByDay: row.doneByDay });
            }
        }

        return result;
    }, [db]);

    const getActivityWeight = useCallback(async (): Promise<IUserExerciseNameActivity[]> => {
        const allRows = await db.getAllAsync<{ name: string; day: string; doneByDay: number }>(`
            SELECT name, day, doneByDay
            FROM (
                SELECT
                    userExercises.name                         AS name,
                    date(userWorkouts.created_at, 'localtime') AS day,
                    userWorkouts.reps_or_value                 AS doneByDay,
                    ROW_NUMBER() OVER (
                        PARTITION BY 
                            userExercises.id, 
                            date(userWorkouts.created_at, 'localtime')
                        ORDER BY 
                            userWorkouts.created_at DESC
                    ) AS rn
                FROM userExercises
                LEFT JOIN userWorkouts ON userWorkouts.exercise_id = userExercises.id
                WHERE userExercises.name = 'weight'
            )
            WHERE rn = 1
            ORDER BY day DESC;
        `);

        const result: IUserExerciseNameActivity[] = [];

        for (const row of allRows) {
            let exercise = result.find(e => e.name === row.name);
            if (!exercise) {
                exercise = { name: row.name, activity: [] };
                result.push(exercise);
            }
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            if (row.day !== null) {
                exercise.activity.push({ day: row.day, doneByDay: row.doneByDay });
            }
        }

        return result;
    }, [db]);

    const getByDayUserInfo = useCallback(async (): Promise<IUserWorkout[]> => {
        const currentDay = new Date();
        const start = new Date(currentDay);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setDate(end.getDate() + 1);

        const toSqlite = (d: Date): string => d.toISOString().replace("T", " ").slice(0, 19);

        const allRows = await db.getAllAsync<IUserWorkout>(`SELECT * FROM userWorkouts WHERE created_at >= ? AND created_at < ?;`, [toSqlite(start), toSqlite(end)]);
        return allRows;
    }, [db]);

    const getAlluserInfoGoals = useCallback(async (): Promise<IUserInfoGoals[]> => {
        const allRows = await db.getAllAsync<IUserInfoGoals>("SELECT * FROM userExercisesGoals;");
        return allRows;
    }, [db]);

    const getAllActivityDays = useCallback(async (): Promise<IDays[]> => {
        const allRows = await db.getAllAsync<IDays>(`
            SELECT date(created_at, 'localtime') AS day
            FROM userWorkouts
            GROUP BY date(created_at, 'localtime')
        `);
        return allRows;
    }, [db]);

    const getAllActivityDaysByMonth = useCallback(async (year: number, month: number): Promise<IDays[]> => {
        if (month > 12 || month <= 0) throw new Error(" Pass correct argument ");
    
        const year_month = `${year}-${month}`;

        const allRows = await db.getAllAsync<IDays>(`
            SELECT DISTINCT date(created_at, 'localtime') AS day
            FROM userWorkouts
            WHERE strftime('%Y-%m', created_at, 'localtime') = ?
            ORDER BY day
        `, year_month);
        return allRows;
    }, [db]);
    
    const getAllActivityByDay = useCallback(async (date: string): Promise<IDaysExercises[]> => {
        if (!date) throw new Error("Pass some valid date");

        const allRows= await db.getAllAsync<{exercise_name: string, id: number, done: number, day: string}>(`
            SELECT  userExercises.name AS exercise_name, 
                    userWorkouts.id, 
                    userWorkouts.reps_or_value AS done, 
                    userWorkouts.created_at AS day
            FROM userExercises 
            JOIN userWorkouts
            WHERE date(created_at, 'localtime') = ? AND userExercises.id = userWorkouts.exercise_id
        `, date)

        let resultList: IDaysExercises[] = [];

        for (let i = 0; i < allRows.length; i++) {
            const row = allRows[i];
            if (!row) continue; 
        
            let indexInResultList = resultList.findIndex(i => i.exercise_name === row.exercise_name);

            if (indexInResultList !== -1) {
                const group = resultList[indexInResultList];
                if (!group) continue;
                group.info.push({id: row.id, done: row.done, day: row.day});
            } else {
                resultList.push({exercise_name: row.exercise_name, info: [{id: row.id, done: row.done, day: row.day}]});
            }
        }
        
        return resultList;
    }, [db]);

    const getAllActivityDaysByExerciseId = useCallback(async (id: number): Promise<IDaysActivity[]> => {
        const allRows = await db.getAllAsync<IDaysActivity>(`
            SELECT userWorkouts.created_at AS day, userWorkouts.id, userWorkouts.reps_or_value AS done
            FROM userWorkouts
            JOIN userExercises ON userExercises.id = userWorkouts.exercise_id AND userExercises.id = ?
            ORDER BY userWorkouts.created_at DESC
        `, id);
        return allRows;
    }, [db]);

    const deleteOneActivityDayByExerciseId = useCallback(async (id: number): Promise<void> => {
        await db.runAsync(`
            DELETE FROM userWorkouts WHERE id = ?
        `, id);
    }, [db]);

    const deleteLastActivityById = async (id: number): Promise<void> => {
        await db.runAsync(`
            DELETE FROM userWorkouts
            WHERE id = (
                SELECT id
                FROM userWorkouts
                WHERE date(created_at, 'localtime') = date('now', 'localtime')
                AND exercise_id = ?
                ORDER BY created_at DESC, id DESC
                LIMIT 1
            );
        `, id);
        console.log("Last activity deleted successfully.");
    };

    const deleteExercise = async (id: number): Promise<void> => {
        await db.withTransactionAsync(async () => {
            const row = await db.getFirstAsync<{ order_id: number }>(`
                SELECT order_id FROM userExercises WHERE id = ?
            `, id);

            if (!row) return;

            await db.runAsync(`
                DELETE FROM userExercises
                WHERE id = ?
            `, id);

            await db.runAsync(`
                UPDATE userExercises SET order_id = -(order_id - 1) WHERE order_id > ?
            ` , row.order_id);

            await db.runAsync(`
                UPDATE userExercises SET order_id = -order_id WHERE order_id < 0
            `);
        });
        console.log("Exercise deleted successfully.");
    };

    const deleteDataAll = async (): Promise<void> => {
        await db.withTransactionAsync(async () => {
            await db.runAsync(`DELETE FROM userWorkouts`);
            await db.runAsync(`DELETE FROM userDefaultStats`);
            await db.runAsync(`DELETE FROM userExercises`);
            await db.runAsync(`DELETE FROM userExercisesGoals`);
        });
        await db.execAsync('VACUUM');
        console.log("All data successfully deleted!")
    }

    return {
        db,
        setDefaultData,
        addDataHeight,
        addDataWeight,
        addDataWeightByDay,
        addExercise,
        addExerciseByDay,
        addExerciseAndGoal,
        changeGoals,
        changeExerciseName,
        updateOrder,
        getAllDataDefault,
        getAllWorkouts,
        getAlluserInfoGoals,
        getAllExercises,
        getByDayUserInfo,
        getALLExercisesByNameGoalDone,
        getOneExerciseByNameGoalDone,
        getAllExercisesByNameActivity,
        getAllActivityDays,
        getAllActivityDaysByMonth,
        getAllActivityByDay,
        getOneExercisesByIdActivity,
        getOneExercisesByNameActivity,
        getActivityWeight,
        getAllActivityDaysByExerciseId,
        deleteOneActivityDayByExerciseId,
        deleteLastActivityById,
        deleteExercise,
        deleteDataAll,
    };
};

export default useDatabase;
