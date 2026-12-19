import { ReactElement, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Calendar, CalendarProps } from "react-native-calendars";
import theme from "../../theme";

type CalendarTheme = NonNullable<CalendarProps['theme']>;

const calendarTheme = {
    backgroundColor: theme.colors.BoxBackground,
    calendarBackground: theme.colors.BoxBackground,
    textSectionTitleColor: '#b6c1cd',
    selectedDayBackgroundColor: '#00adf5',
    selectedDayTextColor: '#ffffff',
    todayTextColor: '#00adf5',
    dayTextColor: theme.colors.textPrimary,
    'stylesheet.calendar.main': {
        week: {
            marginTop: 2,
            marginBottom: 2,
            flexDirection: "row",
            justifyContent: "space-around",
        },
    },
    'stylesheet.day.basic': {
        base: {
            width: 30,
            height: 30,
            alignItems: "center",
            justifyContent: "center",
        },
    },
} as CalendarTheme;

const ActivityMapNew = (): ReactElement => {
    const [selected, setSelected] = useState('');
    console.log(selected);
    return (
        <View style={styles.container}>
            <Calendar
                style={styles.calendar}
                onDayPress={(day) => setSelected(day.dateString)}
                markedDates={{
                    [selected]: { selected: true, disableTouchEvent: true },
                }}
                theme={calendarTheme}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderRadius: theme.borders.borderRadius,
        borderWidth: 0.5,
    },
    calendar: {
        borderRadius: theme.borders.borderRadius,
        overflow: 'hidden',
    }
});

export default ActivityMapNew;