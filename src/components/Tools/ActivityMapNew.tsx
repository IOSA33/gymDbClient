import { ReactElement, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Calendar } from "react-native-calendars";
import theme from "../../theme";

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
                theme={{
                    backgroundColor: '#ffffff',
                    calendarBackground: '#ffffff',
                    textSectionTitleColor: '#b6c1cd',
                    selectedDayBackgroundColor: '#00adf5',
                    selectedDayTextColor: '#ffffff',
                    todayTextColor: '#00adf5',
                    dayTextColor: '#2d4150',
                    textDisabledColor: '#dd99ee'
                }}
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
        backgroundColor: theme.colors.BoxBackground
    }
});

export default ActivityMapNew;