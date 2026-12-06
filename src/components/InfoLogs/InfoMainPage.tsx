import { useEffect, useState, type ReactElement } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Text from "../Tools/Text";
import useDatabase from "../../hooks/useDatabase";
import { type IInfoLogs } from "../../interfaces";
import { Link } from "react-router-native";
import theme from "../../theme";

const InfoMainPage = (): ReactElement => {
    const { getALLExercisesByNameGoalDone } = useDatabase();
    const [info, setInfo] = useState<IInfoLogs[]>([]);

    useEffect(() => {
        const getData = async (): Promise<void> => {
            const data2 = await getALLExercisesByNameGoalDone();
            setInfo(data2);
        };

        void getData();
    }, [getALLExercisesByNameGoalDone]);

    return (
        <View style={styles.container}>
            <Text style={{ paddingVertical: 8, fontSize: 20, fontWeight: "bold" }}>Your Logs</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
                {info.map((i) => {
                    return (
                        <Link
                            to="/onepageinfo"
                            state={{ id: i.id }}
                            style={[styles.box, {
                                borderColor: i.done >= i.goal ? "#24ad1c" : theme.borders.borderColor,
                                borderWidth: i.done >= i.goal ? 1 : theme.borders.borderWidth,
                            }]}
                            key={i.id}
                            underlayColor={theme.colors.WhiteBoxPressed}
                        >
                            <View style={{ flexDirection: "row" }}>
                                <View>
                                    <Text fontSize="subheading" fontWeight="bold">{i.name}</Text>
                                    <Text>
                                        Your goal is:
                                        {" "}
                                        {i.goal}
                                    </Text>
                                    <Text>
                                        You have done:
                                        {" "}
                                        {i.done}
                                    </Text>
                                </View>
                                {i.done >= i.goal ? <Text style={{ marginLeft: "auto", color: "#0eb005" }} fontWeight="bold">Great Job!</Text> : ""}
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
        padding: 20,
        marginTop: 10,
    },
    addButton: {
        position: "absolute",
        right: 5,
        zIndex: 10,
        paddingLeft: 20,
        paddingRight: 20,
        paddingTop: 10,
        paddingBottom: 10,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
        borderWidth: theme.borders.borderWidth,
        backgroundColor: theme.colors.MainButtonBackground,
    },
});

export default InfoMainPage;
