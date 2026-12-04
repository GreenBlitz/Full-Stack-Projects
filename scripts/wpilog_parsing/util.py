import math
import numpy as np

from wpilog import Signal, WpiLog

ENABLED_SIGNAL_NAME = "/DriverStation/Enabled"
AUTONOMOUS_SIGNAL_NAME = "/DriverStation/Autonomous"


def isTeleopAtTimestamp(timestamp: float, log: WpiLog):
    enabled_signal = log.get(ENABLED_SIGNAL_NAME)
    autonomous_signal = log.get(AUTONOMOUS_SIGNAL_NAME)
    return enabled_signal.at(timestamp) and not autonomous_signal.at(timestamp)


def getJoystickNorm(name, joystick_axis_values_signal: Signal, x_index, y_index):
    joystick_norm_signal = Signal(name, "float")
    for time, axis_values in joystick_axis_values_signal:
        if len(axis_values) > 0:
            x_value = axis_values[x_index]
            y_value = axis_values[y_index]
            joystick_norm_signal.append(time, math.sqrt(math.pow(x_value, 2) + math.pow(y_value, 2)))
        else:
            joystick_norm_signal.append(time, 0)
    return joystick_norm_signal


def getJoystickAngle(name, joystick_axis_values_signal: Signal, x_index, y_index):
    joystick_angle_signal = Signal(name, "float")
    for time, axis_values in joystick_axis_values_signal:
        if len(axis_values) > 0:
            x_value = axis_values[x_index]
            y_value = axis_values[y_index]
            joystick_angle_signal.append(time, math.atan2(y_value, x_value))
        else:
            joystick_angle_signal.append(time, 0)
    return joystick_angle_signal


def unwrapAngleSignal(signal: Signal):
    unwrapped_signal = Signal(f"unwrapped {signal.name}", "double")
    unwrapped_values = np.unwrap(np.asarray(signal.values))
    for time, value in zip(signal.timestamps, unwrapped_values.tolist()):
        unwrapped_signal.append(time, value)
    return unwrapped_signal
