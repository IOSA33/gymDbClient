import { type ReactElement, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Link } from "react-router-native";
import { Feather } from "@expo/vector-icons";

import Text from "../Tools/Text";
import theme from "../../theme";
import useDatabase from "../../hooks/useDatabase";
import Grapth from "../Tools/Graph";
import ActivityMapNew from "../Tools/ActivityMapNew";
import { type IUserExerciseNameActivity, type IDefaultData, type IDaysExercises } from "../../interfaces";

const Profile = (): ReactElement => {
    const { getAllDataDefault, getActivityWeight, getLatestWeight, getAllActivityByDay, deleteOneActivityDayByExerciseId } = useDatabase();
    const [dataForGraph, setDataForGraph] = useState<IUserExerciseNameActivity[]>([]);
    const [info, setInfo] = useState<IDefaultData[]>([]);
    const [refresh, setRefresh] = useState<boolean>(false);
    const [showWeightGraph, setShowWeightGraph] = useState<boolean>(false);
    const [weight, setWeight] = useState<number>(0);

    const [info1, setInfo1] = useState<IDaysExercises[]>([]);
    const [selected, setSelected] = useState("");

    useEffect(() => {
        const getData = async (): Promise<void> => {
            try {
                const data = await getAllDataDefault();
                setInfo(data);
                const data1 = await getActivityWeight();
                setDataForGraph(data1);

                if (selected !== "") {
                    const result1 = await getAllActivityByDay(selected);
                    setInfo1(result1);
                }

                const weightResult = await getLatestWeight();
                setWeight(weightResult);
            } catch (e) {
                console.error(e);
            }
        };

        void getData();
    }, [getAllDataDefault, refresh, getActivityWeight, getAllActivityByDay, selected, getLatestWeight]);

    const calculateBmi = useMemo((): number => {
        const { height } = info[0] ?? {};
        if (!height) return 0;
        const num: number = weight / ((height / 100) * (height / 100));
        const roundedNum = Number(num.toFixed(2));
        return roundedNum;
    }, [info, weight]);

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
                        setRefresh(!refresh);
                    },
                },
            ],
        );
    };

    return (
        <View style={styles.seperateViews}>
            <ScrollView contentContainerStyle={{ paddingBottom: 300 }} showsVerticalScrollIndicator={false}>
                <View>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.title}>Welcome </Text>
                        <Link to="/settings" style={styles.settingsButton} underlayColor={theme.colors.WhiteBoxPressed}>
                            <Text color="white">Settings</Text>
                        </Link>
                    </View>

                    {/* Part 1 */}
                    <View>
                        <Text fontSize="subheading" style={{ marginBottom: 14, marginTop: 16 }}>Basic Information</Text>

                        <View style={styles.basicInformationContainer}>
                            <Text style={{ marginVertical: 6, margin: 6, fontSize: 15 }}>
                                Height:
                                {" "}
                                {info[0]?.height ?? 0}
                                {" "}
                                cm
                            </Text>

                            <Pressable style={{ flexDirection: "row", marginVertical: 6, marginBottom: 7, margin: 6 }} onPress={() => { setShowWeightGraph(!showWeightGraph); }}>
                                <Text style={{ fontSize: 15 }}>
                                    Weight:
                                    {" "}
                                    {weight}
                                    {" "}
                                    kg
                                </Text>

                                <View style={{ marginLeft: "auto", marginRight: 5 }}>
                                    {!showWeightGraph && <Text>Show Graph</Text>}
                                    {showWeightGraph && <Text>Close</Text> }
                                </View>
                            </Pressable>

                            {showWeightGraph
                                && (
                                    <View style={{ padding: 10 }}>
                                        <Grapth data={dataForGraph[0]?.activity.map((j) => { return { x: new Date(j.day).getTime(), y: j.doneByDay }; }) ?? []} />
                                    </View>
                                )}

                            <Text style={{ marginVertical: 6, margin: 6, fontSize: 15 }}>
                                BMI:
                                {" "}
                                {calculateBmi}
                            </Text>
                        </View>
                    </View>

                    {/* Part 2 */}
                    <View>
                        <Text fontSize="subheading" style={{ marginBottom: 14, marginTop: 20 }}>Look Activity</Text>

                        <View style={{ margin: 10 }}>
                            <ActivityMapNew selected={selected} setSelected={setSelected} />
                        </View>
                    </View>

                    {/* Part 3 */}
                    <View>
                        {info1.map(item => (
                            <View key={item.exercise_name}>
                                <Text fontSize="subheading" style={{ marginBottom: 14, marginTop: 20 }}>{item.exercise_name}</Text>

                                {item.info.map(i => (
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
                                            <Text color="white">
                                                {" "}
                                                <Feather name="trash-2" size={16} color="white" />
                                                {" "}
                                            </Text>
                                        </Pressable>
                                    </View>

                                ))}
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>

            <Link to="/loginfo" underlayColor={theme.colors.MainButtonBackgroundPressed} style={styles.addActivityButton}>
                <Text color="white" fontSize="subheading" fontWeight="bold">Add activity</Text>
            </Link>
        </View>
    );
};

const styles = StyleSheet.create({
    title: {
        fontSize: 27,
        fontWeight: "bold",
    },
    seperateViews: {
        flex: 1,
        padding: 5,
    },
    addActivityButton: {
        flex: 1,
        borderRadius: theme.borders.borderRadiusMax,
        borderWidth: theme.borders.borderWidth,
        position: "absolute",
        bottom: 10,
        left: 5,
        right: 5,
        padding: 28,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: theme.colors.MainButtonBackground,
        borderColor: theme.borders.borderColor,
        // iOS
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        // Android
        elevation: 5,
    },
    settingsButton: {
        borderWidth: theme.borders.borderWidth,
        backgroundColor: theme.colors.MainButtonBackground,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadiusMax,
        alignItems: "center",
        justifyContent: "center",
        padding: 13,
        marginLeft: "auto",
    },
    basicInformationContainer: {
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        padding: 5,
        paddingLeft: 10,
        margin: 10,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
    },
    activityItemBox: {
        flexDirection: "row",
        padding: 10,
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
        marginHorizontal: 10,
        marginVertical: 6,
        alignItems: "center",
    },
    activityItemBoxDelete: {
        marginLeft: "auto",
        backgroundColor: theme.colors.deleteButton,
        borderRadius: theme.borders.borderRadius,
        paddingHorizontal: 10,
        padding: 6,
    },
    header: {
        alignItems: "center",
        flexDirection: "row",
        marginBottom: 10,
        marginTop: 2,
    },
});

export default Profile;
