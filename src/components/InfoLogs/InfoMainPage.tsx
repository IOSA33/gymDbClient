import { useEffect, useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Text from "../Tools/Text";
import useDatabase from "../../hooks/useDatabase";
import { type IInfoLogs } from "../../interfaces";
import { Link } from "react-router-native";
import theme from "../../theme";

const InfoMainPage = (): ReactElement => {
    const { getALLExercisesByNameGoalDone, setDefaultData } = useDatabase();
    const [info, setInfo] = useState<IInfoLogs[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refresh, setRefresh] = useState<boolean>(false);

    useEffect(() => {
        const getData = async (): Promise<void> => {
            try {
                const data2 = await getALLExercisesByNameGoalDone();
                setInfo(data2);
            } catch (error) {
                console.error("Failed to load activities", error);
            } finally {
                setLoading(false);
            }
        };

        void getData();
    }, [getALLExercisesByNameGoalDone, refresh]);

    return (
        <View style={styles.container}>
            <Text style={{ paddingVertical: 13, fontSize: 20, fontWeight: "bold" }}>Your Logs</Text>

            {!loading && info.length === 0 && (
            <Pressable
                style={{ backgroundColor: theme.colors.MainButtonBackground, padding: 22, borderRadius: theme.borders.borderRadiusMax, marginVertical: 20, alignItems: "center" }}
                onPress={async () => {
                    setLoading(true);
                    try {
                        await setDefaultData();
                        setRefresh(!refresh);
                    } catch (error) {
                        console.error("Failed to set default data", error);
                        setLoading(false);
                    }
                }}
            >
                <Text color="white" fontSize="subheading" fontWeight="bold">Set a default data?</Text>
            </Pressable>
            )}

            <ScrollView showsVerticalScrollIndicator={false}>
                {info.map((i) => {
                    return (
                        <Link
                            to="/onepageinfo"
                            state={{ id: i.id }}
                            style={[styles.box, {
                                borderColor: i.done >= i.goal ? "#6db165ff" : theme.borders.borderColor,
                            }]}
                            key={i.id}
                            underlayColor={theme.colors.WhiteBoxPressed}
                        >
                            <View style={{ flexDirection: "row" }}>
                                <View>
                                    <Text fontSize="subheading" fontWeight="bold" style={{ color: i.done >= i.goal ? "#78be72ff" : "", marginVertical: 5 }}>{i.name}</Text>
                                    <Text style={{ margin: 4 }}>
                                        Daily goal is:
                                        {" "}
                                        {i.goal}
                                    </Text>
                                    <Text style={{ margin: 4 }}>
                                        You have done:
                                        {" "}
                                        {i.done}
                                    </Text>
                                </View>
                                {/* {i.done >= i.goal ? <Text style={{ marginLeft: "auto", color: "#2563EB" }} fontWeight="bold">Great Job!</Text> : ""} */}
                            </View>
                        </Link>
                    );
                })}
            </ScrollView>

            <Link to="/addnewactivity" style={styles.addButton} underlayColor="#d37799">
                <Text color="white">
                    Add new
                </Text>
            </Link>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: "column",
    },
    box: {
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
        borderWidth: theme.borders.borderWidth,
        padding: 10,
        marginTop: 11,
    },
    addButton: {
        position: "absolute",
        right: 0,
        zIndex: 10,
        paddingLeft: 20,
        paddingRight: 20,
        paddingTop: 10,
        paddingBottom: 10,
        borderRadius: theme.borders.borderRadiusMax,
        borderColor: theme.borders.borderColor,
        borderWidth: theme.borders.borderWidth,
        backgroundColor: theme.colors.MainButtonBackground,
    },
});

export default InfoMainPage;
