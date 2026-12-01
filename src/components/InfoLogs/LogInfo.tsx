import { type ReactElement, useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Text from "../Tools/Text";
import { type IInfoLogs } from "../../interfaces";
import useDatabase from "../../hooks/useDatabase";
import Item from "./Item";

const LogInfo = (): ReactElement => {
    const { getALLExercisesByNameGoalDone } = useDatabase();
    const [refresh] = useState<boolean>(false);
    const [userExercises, setUserExercises] = useState<IInfoLogs[]>([]);

    useEffect(() => {
        const getData = async (): Promise<void> => {
            try {
                const data = await getALLExercisesByNameGoalDone();
                setUserExercises(data);
            } catch (e) {
                console.error(e);
            }
        };
        void getData();
    }, [getALLExercisesByNameGoalDone, refresh]);

    return (
        <View>
            <View>
                <Text style={{ padding: 10, fontSize: 20, fontWeight: "bold" }}>Activity for Today</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
                {userExercises.map(item => (
                    <Item
                        key={item.name}
                        to="/addactivity"
                        {...item}
                        state={{ change: item.name, currentValue: item.done, execute: item.name }}
                    />
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 15,
    },
});

export default LogInfo;
