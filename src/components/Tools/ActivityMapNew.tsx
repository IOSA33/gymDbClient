import { type ReactElement, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Calendar, type CalendarProps } from "react-native-calendars";

import useDatabase from "../../hooks/useDatabase";
import { type IDays } from "../../interfaces";
import theme from "../../theme";

type CalendarTheme = NonNullable<CalendarProps["theme"]>;

const calendarTheme = {
    "backgroundColor": theme.colors.BoxBackground,
    "calendarBackground": theme.colors.BoxBackground,

    "dayTextColor": theme.colors.textPrimaryGray,
    "textSectionTitleColor": "#b6c1cd",
    "selectedDayTextColor": "#ffffff",
    "todayTextColor": theme.colors.MainButtonBackground,
    "todayBackgroundColor": "#2d333b",
    "monthTextColor": theme.colors.textPrimaryGray,
    "arrowColor": theme.colors.WhiteBoxPressed,

    "stylesheet.calendar.main": {
        week: {
            marginTop: 2,
            marginBottom: 2,
            flexDirection: "row",
            justifyContent: "space-around",
        },
    },
    "stylesheet.day.basic": {
        base: {
            width: 30,
            height: 38,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: theme.borders.borderRadius,
        },
        selected: {
            borderRadius: theme.borders.borderRadius,
        },
        today: {
            borderRadius: theme.borders.borderRadius,
        },
    },
} as CalendarTheme;

interface IProps {
    selected: string;
    setSelected: (value: string) => void;
}

const ActivityMapNew = ({ selected, setSelected }: IProps): ReactElement => {
    const [days, setDays] = useState<IDays[]>([]);
    const [month, setMonth] = useState<{ year: number; month: number }>(() => {
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth() + 1 };
    });
    const { getAllActivityDaysByMonth } = useDatabase();

    useEffect((): void => {
        const getData = async (): Promise<void> => {
            try {
                const result = await getAllActivityDaysByMonth(month.year, month.month);
                setDays(result);
            } catch (e) {
                console.error(e);
            }
        };

        void getData();
    }, [getAllActivityDaysByMonth, month]);

    const markedDates: NonNullable<CalendarProps["markedDates"]> = {};

    days.forEach((i) => {
        markedDates[i.day] = { selected: true, selectedColor: theme.colors.MainButtonBackgroundPressed };
    });

    if (selected) {
        markedDates[selected] = {
            selected: true,
            selectedColor: theme.colors.WhiteBoxPressed,
            disableTouchEvent: true,
        };
    }

    return (
        <View style={styles.container}>
            <Calendar
                style={styles.calendar}
                onDayPress={(day) => { setSelected(day.dateString); }}
                markedDates={markedDates}
                onMonthChange={({ year, month }) => { setMonth({ year, month }); }}
                hideExtraDays
                theme={calendarTheme}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderRadius: theme.borders.borderRadius,
        borderWidth: 0.5,
    },
    calendar: {
        borderRadius: theme.borders.borderRadius,
        overflow: "hidden",
        paddingBottom: 14,
    },
});

export default ActivityMapNew;
