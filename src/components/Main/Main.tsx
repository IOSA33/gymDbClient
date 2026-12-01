import { type ReactElement } from "react";
import { Keyboard, Platform, Pressable, StyleSheet, View } from "react-native";
import { Route, Routes, Navigate } from "react-router-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { SQLiteProvider, type SQLiteDatabase } from "expo-sqlite";
import Animated, { FadeIn, FadeOutDown } from "react-native-reanimated";

import AppBar from "../AppBar/AppBar";
import LogInfo from "../InfoLogs/LogInfo";
import Profile from "../Profile/Profile";
import Text from "../Tools/Text";
import AddActivity from "../InfoLogs/AddActivity";
import ProfileSettings from "../Profile/ProfileSettings";
import OneSetting from "../Profile/OneSetting";
import GoalsOneSetting from "../InfoLogs/GoalsOneSetting";
import AddNewActivity from "../InfoLogs/AddNewActivity";
import InfoMainPage from "../InfoLogs/InfoMainPage";
import OnePageInfo from "../InfoLogs/OnePageInfo";
import theme from "../../theme";

const Main = (): ReactElement => {
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <View style={{ paddingBottom: insets.bottom, backgroundColor: "white" }}></View>
                <Text fontSize="subheading" fontWeight="bold" style={{ backgroundColor: "white", paddingLeft: 13, paddingBottom: 5 }}>Gym Db.</Text>
                <SafeAreaView style={styles.safeArea} edges={[]}>
                    <View style={styles.ContentInsafeArea}>
                        <SQLiteProvider databaseName="test.db" onInit={migrateDb}>
                            <Routes>
                                <Route path="/" element={<Profile />} />
                                <Route path="*" element={<Navigate to="/" replace />} />

                                <Route
                                    path="/loginfo"
                                    element={(
                                        <Animated.View key="loginfo" entering={FadeIn.duration(200)} exiting={FadeOutDown.duration(140)} style={{ flex: 1, paddingBottom: insets.bottom + 30 }}>
                                            <LogInfo />
                                        </Animated.View>
                                    )}
                                />

                                <Route
                                    path="/infomainpage"
                                    element={
                                        <InfoMainPage />
                                    }
                                />

                                <Route
                                    path="/onepageinfo"
                                    element={(
                                        <Animated.View key="onepageinfo" entering={FadeIn.duration(200)} exiting={FadeOutDown.duration(140)} style={{ flex: 1 }}>
                                            <OnePageInfo />
                                        </Animated.View>
                                    )}
                                />

                                <Route
                                    path="/addactivity"
                                    element={(
                                        <Pressable style={{ flex: 1 }} onPress={() => { if (Platform.OS !== "web") Keyboard.dismiss(); }} accessible={false}>
                                            <Animated.View key="addactivity" entering={FadeIn.duration(200)} exiting={FadeOutDown.duration(140)} style={{ flex: 1 }}>
                                                <AddActivity />
                                            </Animated.View>
                                        </Pressable>
                                    )}
                                />
                                <Route
                                    path="/addnewactivity"
                                    element={(
                                        <Pressable style={{ flex: 1 }} onPress={() => { if (Platform.OS !== "web") Keyboard.dismiss(); }} accessible={false}>
                                            <Animated.View key="addactivity" entering={FadeIn.duration(200)} exiting={FadeOutDown.duration(140)} style={{ flex: 1 }}>
                                                <AddNewActivity />
                                            </Animated.View>
                                        </Pressable>
                                    )}
                                />

                                <Route
                                    path="/goalsonesetting"
                                    element={(
                                        <Pressable style={{ flex: 1 }} onPress={() => { if (Platform.OS !== "web") Keyboard.dismiss(); }} accessible={false}>
                                            <Animated.View key="goalsonesetting" entering={FadeIn.duration(200)} exiting={FadeOutDown.duration(140)} style={{ flex: 1 }}>
                                                <GoalsOneSetting />
                                            </Animated.View>
                                        </Pressable>
                                    )}
                                />

                                <Route
                                    path="/profile"
                                    element={
                                        <Profile />
                                    }
                                />

                                <Route
                                    path="/settings"
                                    element={(
                                        <Animated.View key="settings" entering={FadeIn} exiting={FadeOutDown.duration(140)} style={{ flex: 1 }}>
                                            <ProfileSettings />
                                        </Animated.View>
                                    )}
                                />
                                <Route
                                    path="/onesetting"
                                    element={(
                                        <Pressable style={{ flex: 1 }} onPress={() => { if (Platform.OS !== "web") Keyboard.dismiss(); }} accessible={false}>
                                            <Animated.View key="onesetting" entering={FadeIn} exiting={FadeOutDown.duration(140)} style={{ flex: 1 }}>
                                                <OneSetting />
                                            </Animated.View>
                                        </Pressable>
                                    )}
                                />

                                {/* TODO: FEEDBACK page */}
                                {/* <Route path="/feedback" element={<Feedback />} /> */}

                            </Routes>
                        </SQLiteProvider>
                    </View>
                </SafeAreaView>
            </View>

            <View style={{ paddingBottom: insets.bottom }}>
                <AppBar />
            </View>
        </View>
    );
};

const migrateDb = async (db: SQLiteDatabase): Promise<void> => {
    // await db.execAsync('DROP TABLE IF EXISTS userDefaultStats;');
    // await db.execAsync('DROP TABLE IF EXISTS userExercises;');
    // await db.execAsync('DROP TABLE IF EXISTS userWorkouts;');
    // await db.execAsync('DROP TABLE IF EXISTS userExercisesGoals;');

    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS userDefaultStats (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            height INTEGER DEFAULT 0,
            weight INTEGER DEFAULT 0
        );
    `);

    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS userExercises (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE
        );
    `);

    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS userWorkouts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            exercise_id INTEGER NOT NULL REFERENCES userExercises(id) ON DELETE CASCADE,
            reps_or_value INTEGER NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
    `);

    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS userExercisesGoals (
            id INTEGER PRIMARY KEY,
            exercise_id INTEGER NOT NULL UNIQUE
                REFERENCES userExercises(id) ON DELETE CASCADE,
            goal INTEGER NOT NULL
        );
    `);
    console.log("Database: Created or opened successfully.");

    // Creating DEFAULT VALUES
    await db.execAsync(`
        INSERT OR IGNORE INTO userExercises (name) 
        VALUES 
        ('push-ups'),
        ('pull-ups'),
        ('Water consumed today'),
        ('sit-ups'),
        ('Went for a run today');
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

    console.log("Database: Inserted values successfully.");
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.AppBackground,
    },
    content: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        margin: 13,
    },
    ContentInsafeArea: {
        flex: 1,
    },
});

export default Main;
