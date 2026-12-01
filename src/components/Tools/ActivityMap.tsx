import { type ReactElement, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import useDatabase from "../../hooks/useDatabase";
import { type IDays } from "../../interfaces";
import theme from "../../theme";

const WEEKS = 19;

const toKey = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const ActivityMap = (): ReactElement => {
    const [days, setDays] = useState<IDays[]>([]);
    const { getAllActivityDays } = useDatabase();

    useEffect(() => {
        const getData = async (): Promise<void> => {
            setDays(await getAllActivityDays());
        };
        void getData();
    }, [getAllActivityDays]);

    const doneDays = new Set(days.map(d => d.day));

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const mondayThisWeek = new Date(today);
    mondayThisWeek.setDate(today.getDate() - ((today.getDay() + 6) % 7));

    const start = new Date(mondayThisWeek);
    start.setDate(mondayThisWeek.getDate() - (WEEKS - 1) * 7);

    const columns: (boolean | null)[][] = [];
    for (let w = 0; w < WEEKS; w++) {
        const column: (boolean | null)[] = [];
        for (let d = 0; d < 7; d++) {
            const date = new Date(start);
            date.setDate(start.getDate() + w * 7 + d);
            column.push(date > today ? null : doneDays.has(toKey(date)));
        }
        columns.push(column);
    }

    return (
        <View style={styles.container}>
            {columns.map((column, w) => (
                <View key={w}>
                    {column.map((done, d) => (
                        <Square key={d} done={done} />
                    ))}
                </View>
            ))}
        </View>
    );
};

const Square = ({ done }: { done: boolean | null }): ReactElement => {
    if (done === null) return <View style={styles.square} />;
    return (
        <View
            style={[
                styles.square,
                styles.squareBorder,
                done ? styles.squareGreen : styles.squareGrey,
            ]}
        />
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
    },
    square: {
        width: 12,
        height: 12,
        margin: 1,
        marginLeft: 2,
    },
    squareBorder: {
        borderWidth: theme.borders.borderWidth,
        borderRadius: 5,
    },
    squareGrey: {
        backgroundColor: "#f0f0f0",
    },
    squareGreen: {
        backgroundColor: "#59e04c",
    },
});

export default ActivityMap;
