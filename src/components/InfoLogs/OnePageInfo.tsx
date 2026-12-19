import { type ReactElement, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Link, useLocation, useNavigate } from "react-router-native";
import Text from "../Tools/Text";
import theme from "../../theme";
import useDatabase from "../../hooks/useDatabase";
import { type IDaysActivity, type IInfoLogs, type IUserExerciseNameActivity } from "../../interfaces";
import Grapth from "../Tools/Graph";

interface PageState {
    id: number;
}

const OnePageInfo = (): ReactElement => {
    const { getOneExercisesByIdActivity, deleteLastActivityById, deleteExercise, getOneExerciseByNameGoalDone, getAllActivityDaysByExerciseId, deleteOneActivityDayByExerciseId } = useDatabase();
    const [data, setData] = useState<IUserExerciseNameActivity[]>([]);
    const [infoGoal, setInfoGoal] = useState<IInfoLogs[]>([]);
    const [workouts, setWorkouts] = useState<IDaysActivity[]>([]);
    const [setRefresh] = useState<boolean>(false);
    const [open, setOpen] = useState<boolean>(false);
    const [openActivity, setOpenActivity] = useState<boolean>(true);
    const [sure, setSure] = useState<boolean>(false);
    const location = useLocation();
    const stateFromInfoMainPage = location.state as PageState | null;
    const navigate = useNavigate();

    useEffect(() => {
        const getData = async (): Promise<void> => {
            if (stateFromInfoMainPage?.id === undefined) return;
            const data = await getOneExercisesByIdActivity(stateFromInfoMainPage.id);
            setData(data);
            const data1 = await getOneExerciseByNameGoalDone(stateFromInfoMainPage.id);
            setInfoGoal(data1);
            const data2 = await getAllActivityDaysByExerciseId(stateFromInfoMainPage.id);
            setWorkouts(data2);
        };
        void getData();
    }, [getOneExercisesByIdActivity, stateFromInfoMainPage?.id, setRefresh, getOneExerciseByNameGoalDone, getAllActivityDaysByExerciseId]);

    if (stateFromInfoMainPage === null) {
        return <Text>Change settings from add activity page and some state to it :), (Missing id from state)</Text>;
    }

    const onDeleteExactId = (workoutId: number): void => {
        Alert.alert(
            "Delete this Workout",
            "Are you sure you want to delete this Activity?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await deleteOneActivityDayByExerciseId(workoutId);
                        navigate("/infomainpage");
                    },
                },
            ],
        );
    };

    const onDelete = (): void => {
        Alert.alert(
            "Delete Exercise",
            "If you delete, exercises data will disappear!",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await deleteExercise(stateFromInfoMainPage.id);
                        navigate("/infomainpage");
                    },
                },
            ],
        );
    };

    const onDeleteLastActivity = (): void => {
        Alert.alert(
            "Delete activity",
            "Are you sure you want to delete last activity?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await deleteLastActivityById(stateFromInfoMainPage.id);
                        navigate("/infomainpage");
                    },
                },
            ],
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerBox}>
                
                <View style={{flexDirection: "row", alignItems: "center"}}>
                    <Link to="/infomainpage" style={styles.back} underlayColor={theme.colors.CancelButtonPressed}>
                        <Text fontWeight="bold" color="white">
                            {"<"}
                        </Text>
                    </Link>
                    <Text fontWeight="bold" style={{ fontSize: 25 }}>{infoGoal[0]?.name}</Text>
                </View>

                <View style={{ flexDirection: "row", marginTop: 10, alignItems: "center" }}>
                    <View>
                        <Text>
                            Goal of today:
                            {" "}
                            {infoGoal[0]?.goal}
                        </Text>
                        <Text>
                            You are done:
                            {" "}
                            {infoGoal[0]?.done}
                        </Text>
                    </View>

                    <Pressable
                        style={({ pressed }) => [styles.boxInfo, { margin: 0, marginLeft: "auto", backgroundColor: theme.colors.MainButtonBackground }, pressed && { backgroundColor: theme.colors.WhiteBoxPressed } ]}
                        onPress={() => {
                            setOpen(!open);
                            setSure(false);
                            setOpenActivity(!openActivity);
                        }}
                    >
                        {!open && <Text color="white">Actions</Text>}
                        {open && <Text color="white">Close</Text>}
                    </Pressable>
                </View>
            </View>

            <View style={styles.graphBox}>
                <Text>Graph of Activity</Text>
                <View style={{ width: "100%" }}>
                    <Grapth data={data[0]?.activity.map((j) => { return { x: new Date(j.day).getTime(), y: j.doneByDay }; }) ?? []} />
                </View>
            </View>

            {open && (
                <ScrollView style={{ flex: 1, marginTop: 10, padding: 5 }} showsVerticalScrollIndicator={false}>
                    <Text fontWeight="bold" fontSize="subheading">Actions for Exercise</Text>
                    <Text style={{ marginTop: 5, marginBottom: 5 }}>Change actions</Text>
                    <View style={{ flexDirection: "row" }}>
                        <Link to="/onesetting" 
                            state={{change: data[0]?.name, currentValue: data[0]?.name, execute: "changename", id: stateFromInfoMainPage.id, from: "/onepageinfo"}}
                            style={styles.boxInfo} underlayColor={theme.colors.WhiteBoxPressed}>
                            <Text>
                                Change Name
                            </Text>
                        </Link>

                        <Link to="/goalsonesetting" underlayColor={theme.colors.WhiteBoxPressed} style={styles.boxInfo} state={{ id: stateFromInfoMainPage.id, change: infoGoal[0]?.name, currentValue: infoGoal[0]?.goal, execute: infoGoal[0]?.name }}>
                            <Text>Change Goal</Text>
                        </Link>
                    </View>

                    <Text style={{ marginTop: 10, marginBottom: 5 }}>Delete actions</Text>
                    <Pressable
                        style={[styles.boxInfo, { backgroundColor: theme.colors.deleteButton }]}
                        onPress={onDeleteLastActivity}
                    >
                        <Text color="white">Delete last activity</Text>
                    </Pressable>

                    <View style={{ marginTop: "20%", flexDirection: "row" }}>
                        <Pressable
                            style={[styles.boxInfo, { backgroundColor: sure ? "orange" : theme.colors.deleteButton }]}
                            onPress={() => { setSure(!sure); }}
                        >

                            {!sure && <Text color="white">Delete exercise and exercises data?</Text>}
                            {sure && <Text color="white">Cancel</Text>}
                        </Pressable>

                        {sure && (
                            <Pressable
                                style={[styles.boxInfo, { backgroundColor: theme.colors.deleteButton, marginLeft: "auto" }]}
                                onPress={onDelete}
                            >
                                <Text color="white">Are you sure?</Text>
                            </Pressable>
                        ) }
                    </View>
                </ScrollView>
            )}

            {!open && openActivity && (
                <View style={{ flex: 1, marginTop: 20 }}>
                    <Text fontWeight="bold" fontSize="subheading">Your activity by days</Text>
                    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                        {workouts.map((i) => {
                            return (
                                <View key={i.id} style={styles.activityItemBox}>
                                    <Text>
                                        {i.day}
                                        ,
                                        {" "}
                                        {i.done}
                                    </Text>
                                    <Pressable
                                        style={styles.activityItemBoxDelete}
                                        onPress={() => {
                                            onDeleteExactId(i.id);
                                        }}
                                    >
                                        <Text color="white">Delete</Text>
                                    </Pressable>
                                </View>
                            );
                        })}
                    </ScrollView>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    deleteButton: {
        backgroundColor: "red",
        alignSelf: "flex-start",
        borderRadius: theme.borders.borderRadius,
        padding: 10,
    },
    sureButton: {
        marginLeft: "auto",
        backgroundColor: "red",
        padding: 10,
        borderRadius: theme.borders.borderRadius,
    },
    goalButton: {
        borderRadius: theme.borders.borderRadius,
        padding: 10,
        marginHorizontal: 8,
        justifyContent: "center",
        alignSelf: 'flex-start',
    },
    actionButton: {
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.MainButtonBackground,
        padding: 10,
        justifyContent: "center",
    },
    header: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        padding: 5,
    },
    back: {
        alignSelf: "flex-start",
        justifyContent: "center",
        marginRight: 10,
        padding: 12,
        backgroundColor: theme.colors.CancelButton,
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
    },
    headerBox: {
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        padding: 10,
        marginTop: 10,
        backgroundColor: theme.colors.BoxBackground,
    },
    graphBox: {
        alignItems: "center",
        width: "100%",
        marginTop: 10,
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
        padding: 8,
    },
    activityItemBox: {
        flexDirection: "row",
        padding: 10,
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
        marginVertical: 5,
        alignItems: "center",
    },
    activityItemBoxDelete: {
        marginLeft: "auto",
        backgroundColor: theme.colors.deleteButton,
        borderRadius: theme.borders.borderRadius,
        paddingHorizontal: 10,
        padding: 6,
    },
    boxInfo: {
        alignSelf: "flex-start",
        justifyContent: "center",
        margin: 10,
        padding: 15,
        backgroundColor: theme.colors.BoxBackground,
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
    },
});

export default OnePageInfo;
